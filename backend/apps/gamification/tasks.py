import logging
from datetime import date, timedelta

from celery import shared_task
from django.db.models import Sum
from django.utils import timezone

from .models import (
    Achievement,
    DailyGoal,
    LeaderboardEntry,
    RankingHistory,
    Streak,
    UserAchievement,
    XpTransaction,
)

logger = logging.getLogger(__name__)


@shared_task
def calculate_leaderboards() -> dict:
    """Recalcula os leaderboards (semanal, mensal, todos os tempos)."""
    today = timezone.now().date()
    week_start = today - timedelta(days=today.weekday())
    month = today.strftime("%Y-%m")

    LeaderboardEntry.objects.filter(leaderboard_type=LeaderboardEntry.LeaderboardType.WEEKLY).delete()
    LeaderboardEntry.objects.filter(leaderboard_type=LeaderboardEntry.LeaderboardType.MONTHLY).delete()

    stats = (
        XpTransaction.objects.filter(transaction_type=XpTransaction.TransactionType.EARNED)
        .values("user")
        .annotate(total=Sum("amount"))
        .order_by("-total")
    )

    for board_type, date_field in [
        (LeaderboardEntry.LeaderboardType.WEEKLY, f"created_at__gte={week_start}"),
        (LeaderboardEntry.LeaderboardType.MONTHLY, f"created_at__year={today.year}"),
    ]:
        filter_kwargs = {"transaction_type": XpTransaction.TransactionType.EARNED}
        if board_type == LeaderboardEntry.LeaderboardType.WEEKLY:
            filter_kwargs["created_at__gte"] = week_start
            filter_kwargs["created_at__lt"] = week_start + timedelta(days=7)
        else:
            filter_kwargs["created_at__year"] = today.year
            filter_kwargs["created_at__month"] = today.month

        entries = XpTransaction.objects.filter(**filter_kwargs).values("user").annotate(
            total=Sum("amount")
        ).order_by("-total")

        for rank, entry in enumerate(entries, start=1):
            LeaderboardEntry.objects.create(
                user_id=entry["user"],
                leaderboard_type=board_type,
                score=entry["total"] or 0,
                rank=rank,
                week_start=week_start if board_type == LeaderboardEntry.LeaderboardType.WEEKLY else None,
                month=month if board_type == LeaderboardEntry.LeaderboardType.MONTHLY else "",
            )

    all_time = LeaderboardEntry.objects.filter(
        leaderboard_type=LeaderboardEntry.LeaderboardType.ALL_TIME
    ).order_by("rank")
    if all_time.exists():
        from copy import deepcopy
        first_rank = all_time.first()
        if not first_rank or first_rank.score != (stats[0]["total"] if stats else 0):
            LeaderboardEntry.objects.filter(
                leaderboard_type=LeaderboardEntry.LeaderboardType.ALL_TIME
            ).delete()
            for rank, entry in enumerate(stats, start=1):
                LeaderboardEntry.objects.create(
                    user_id=entry["user"],
                    leaderboard_type=LeaderboardEntry.LeaderboardType.ALL_TIME,
                    score=entry["total"] or 0,
                    rank=rank,
                )
                if rank > 500:
                    break

    logger.info("Leaderboards recalculados: %s", today)
    return {"status": "success", "date": str(today)}


@shared_task
def check_achievements(user_id: int) -> dict:
    """Verifica e desbloqueia conquistas para um utilizador."""
    from django.contrib.auth import get_user_model

    User = get_user_model()
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return {"error": "Utilizador não encontrado"}

    total_xp = (
        XpTransaction.objects.filter(user=user, transaction_type=XpTransaction.TransactionType.EARNED)
        .aggregate(total=Sum("amount"))["total"] or 0
    )
    completed_courses = user.enrollments.filter(is_completed=True).count()
    streak = Streak.objects.filter(user=user).first()
    total_lessons = XpTransaction.objects.filter(
        user=user, source=XpTransaction.Source.LESSON_COMPLETED
    ).count()
    total_reviews = XpTransaction.objects.filter(
        user=user, source=XpTransaction.Source.REVIEW
    ).count()

    unlocked = []
    achievements = Achievement.objects.filter(is_active=True)

    for achievement in achievements:
        if UserAchievement.objects.filter(user=user, achievement=achievement).exists():
            continue

        criteria = achievement.criteria
        progress_data = {}
        should_unlock = False

        if achievement.category == Achievement.Category.LESSONS:
            required = criteria.get("count", 0)
            progress_data = {"completed": total_lessons, "required": required}
            if total_lessons >= required:
                should_unlock = True

        elif achievement.category == Achievement.Category.COMPLETION:
            required = criteria.get("count", 0)
            progress_data = {"completed": completed_courses, "required": required}
            if completed_courses >= required:
                should_unlock = True

        elif achievement.category == Achievement.Category.STREAK:
            required = criteria.get("days", 0)
            current = streak.current_streak if streak else 0
            progress_data = {"current": current, "required": required}
            if current >= required:
                should_unlock = True

        elif achievement.category == Achievement.Category.SOCIAL:
            required = criteria.get("count", 0)
            progress_data = {"reviews": total_reviews, "required": required}
            if total_reviews >= required:
                should_unlock = True

        elif achievement.category == Achievement.Category.QUIZ:
            quiz_score = criteria.get("min_score", 0)
            progress_data = {"current": 0, "required": quiz_score}

        if should_unlock:
            UserAchievement.objects.create(user=user, achievement=achievement)
            user.add_xp(achievement.xp_reward)
            XpTransaction.objects.create(
                user=user,
                amount=achievement.xp_reward,
                balance_after=user.xp_points,
                transaction_type=XpTransaction.TransactionType.EARNED,
                source=XpTransaction.Source.ACHIEVEMENT,
                description=f"Conquista: {achievement.title}",
            )
            unlocked.append(achievement.code)
            logger.info("Conquista desbloqueada para %s: %s", user.email, achievement.title)

        else:
            progress = progress_data.get("current", 0)
            required = progress_data.get("required", 1)
            percentage = min(100.0, (progress / required) * 100) if required else 0.0
            UserAchievement.objects.update_or_create(
                user=user,
                achievement=achievement,
                defaults={
                    "progress_percentage": percentage,
                    "progress_data": progress_data,
                },
            )

    if unlocked:
        from .tasks import send_achievement_notification
        send_achievement_notification.delay(user_id, unlocked)

    return {
        "status": "success",
        "user_id": user_id,
        "unlocked": unlocked,
    }


@shared_task
def update_streaks() -> dict:
    """Actualiza as streaks diárias (cron diário)."""
    today = timezone.now().date()
    yesterday = today - timedelta(days=1)

    inactive = Streak.objects.filter(last_activity_date__lt=yesterday)
    count = inactive.count()
    for streak in inactive:
        if streak.streak_freeze > 0:
            streak.streak_freeze -= 1
            streak.current_streak += 1
            if streak.current_streak > streak.longest_streak:
                streak.longest_streak = streak.current_streak
            streak.save(update_fields=["streak_freeze", "current_streak", "longest_streak"])
        else:
            streak.current_streak = 0
            streak.save(update_fields=["current_streak"])

    logger.info("Streaks actualizadas: %d inactivas", count)
    return {"status": "success", "reset": count}


@shared_task
def reset_daily_goals() -> dict:
    """Cria metas diárias para utilizadores activos (cron diário)."""
    from django.contrib.auth import get_user_model

    User = get_user_model()
    today = timezone.now().date()
    yesterday = today - timedelta(days=1)

    DailyGoal.objects.filter(date__lt=today, is_completed=False).delete()

    # Criar metas padrão para utilizadores com actividade recente
    active_users = User.objects.filter(last_active__date__gte=yesterday, is_active=True)
    created = 0
    for user in active_users:
        defaults = [
            DailyGoal(goal_type=DailyGoal.GoalType.LESSONS, target_value=3),
            DailyGoal(goal_type=DailyGoal.GoalType.MINUTES, target_value=30),
        ]
        for goal_default in defaults:
            _, was_created = DailyGoal.objects.get_or_create(
                user=user,
                date=today,
                goal_type=goal_default.goal_type,
                defaults={"target_value": goal_default.target_value},
            )
            if was_created:
                created += 1

    logger.info("Metas diárias reiniciadas: %d criadas", created)
    return {"status": "success", "created": created}


@shared_task
def send_achievement_notification(user_id: int, achievement_codes: list) -> dict:
    """Envia notificação de conquistas desbloqueadas."""
    from django.contrib.auth import get_user_model
    from django.core.mail import send_mail

    User = get_user_model()
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return {"error": "Utilizador não encontrado"}

    achievements = Achievement.objects.filter(code__in=achievement_codes)
    titles = [a.title for a in achievements]

    UserAchievement.objects.filter(
        user=user, achievement__code__in=achievement_codes
    ).update(is_notified=True)

    try:
        subject = "Nova conquista desbloqueada!"
        message = (
            f"Olá {user.full_name},\n\n"
            f"Parabéns! Desbloqueou as seguintes conquistas:\n"
            + "\n".join(f"  🏆 {t}" for t in titles) +
            f"\n\nContinue assim!\n"
            f"Equipa BissauCursos"
        )
        send_mail(
            subject,
            message,
            "noreply@bissaucursos.com",
            [user.email],
            fail_silently=True,
        )
        logger.info("Notificação de conquistas enviada para %s", user.email)
    except Exception as exc:
        logger.warning("Erro ao enviar notificação de conquista: %s", exc)

    return {"status": "success", "user_id": user_id, "achievements": achievement_codes}
