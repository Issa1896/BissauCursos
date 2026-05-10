import logging

from django.db import models
from django.db.models.signals import post_save
from django.dispatch import receiver

from apps.courses.models import Enrollment, LessonProgress, Review

from .models import DailyGoal, Streak, XpTransaction
from .tasks import check_achievements

logger = logging.getLogger(__name__)


@receiver(post_save, sender=LessonProgress)
def on_lesson_completed(sender, instance: LessonProgress, created: bool, **kwargs):
    """Quando uma aula é concluída: atribui XP, actualiza streak, verifica conquistas."""
    if not instance.completed:
        return

    enrollment = instance.enrollment
    user = enrollment.student
    course = enrollment.course

    from django.utils import timezone
    today = timezone.now().date()

    user.add_xp(10)

    XpTransaction.objects.create(
        user=user,
        amount=10,
        balance_after=user.xp_points,
        transaction_type=XpTransaction.TransactionType.EARNED,
        source=XpTransaction.Source.LESSON_COMPLETED,
        description=f"Aula concluída: {instance.lesson.title}",
        reference_id=str(instance.lesson_id),
    )

    streak, _ = Streak.objects.get_or_create(user=user)
    if streak.last_activity_date != today:
        if streak.last_activity_date == today - timezone.timedelta(days=1) or streak.last_activity_date is None:
            streak.current_streak += 1
        else:
            if streak.streak_freeze > 0:
                streak.streak_freeze -= 1
                streak.current_streak += 1
            else:
                streak.current_streak = 1
        streak.last_activity_date = today
        if streak.current_streak > streak.longest_streak:
            streak.longest_streak = streak.current_streak
        streak.save()

    DailyGoal.objects.filter(
        user=user, date=today, goal_type=DailyGoal.GoalType.LESSONS
    ).update(current_value=models.F("current_value") + 1)

    check_achievements.delay(user.id)

    logger.debug("XP atribuído a %s: +10 (aula)", user.email)


@receiver(post_save, sender=Enrollment)
def on_course_completed(sender, instance: Enrollment, created: bool, **kwargs):
    """Quando um curso é concluído: atribui XP bónus e verifica conquistas."""
    if not instance.is_completed or created:
        return

    user = instance.student
    course = instance.course

    from django.utils import timezone
    today = timezone.now().date()

    bonus_xp = 50
    user.add_xp(bonus_xp)

    XpTransaction.objects.create(
        user=user,
        amount=bonus_xp,
        balance_after=user.xp_points,
        transaction_type=XpTransaction.TransactionType.EARNED,
        source=XpTransaction.Source.COURSE_COMPLETED,
        description=f"Curso concluído: {course.title}",
        reference_id=str(course.id),
    )

    DailyGoal.objects.filter(
        user=user, date=today, goal_type=DailyGoal.GoalType.LESSONS
    ).update(current_value=models.F("current_value") + 5)

    check_achievements.delay(user.id)
    logger.debug("XP bónus atribuído a %s: +%d (curso concluído)", user.email, bonus_xp)


@receiver(post_save, sender=Review)
def on_review_created(sender, instance: Review, created: bool, **kwargs):
    """Quando uma avaliação é submetida: atribui XP."""
    if not created:
        return

    user = instance.student
    review_xp = 15
    user.add_xp(review_xp)

    XpTransaction.objects.create(
        user=user,
        amount=review_xp,
        balance_after=user.xp_points,
        transaction_type=XpTransaction.TransactionType.EARNED,
        source=XpTransaction.Source.REVIEW,
        description=f"Avaliação submetida para: {instance.course.title}",
        reference_id=str(instance.id),
    )

    check_achievements.delay(user.id)
    logger.debug("XP atribuído a %s: +%d (avaliação)", user.email, review_xp)



