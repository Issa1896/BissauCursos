import logging
from datetime import date, timedelta

from django.contrib.auth import get_user_model
from django.db.models import Prefetch, Sum
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.utils.translation import gettext_lazy as _
from django.views.decorators.cache import cache_page
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.permissions import SAFE_METHODS, AllowAny, IsAuthenticated
from rest_framework.response import Response

from .models import (
    Achievement,
    DailyGoal,
    LeaderboardEntry,
    Level,
    RankingHistory,
    Streak,
    UserAchievement,
    XpTransaction,
)
from .serializers import (
    AchievementSerializer,
    DailyGoalCreateSerializer,
    DailyGoalSerializer,
    GamificationDashboardSerializer,
    LeaderboardEntrySerializer,
    LevelSerializer,
    RankingHistorySerializer,
    StreakSerializer,
    UserAchievementDetailSerializer,
    UserAchievementSerializer,
    XpTransactionSerializer,
)

User = get_user_model()
logger = logging.getLogger(__name__)


class LevelViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Level.objects.all()
    serializer_class = LevelSerializer
    permission_classes = [AllowAny]
    lookup_field = "number"

    @method_decorator(cache_page(60 * 60))
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    @method_decorator(cache_page(60 * 60))
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)


class AchievementViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Achievement.objects.filter(is_active=True)
    serializer_class = AchievementSerializer
    permission_classes = [AllowAny]
    lookup_field = "code"

    def get_queryset(self):
        qs = super().get_queryset()
        if self.request.user.is_authenticated and self.action == "list":
            user = self.request.user
            unlocked = UserAchievement.objects.filter(user=user).values_list("achievement_id", flat=True)
            if not self.request.query_params.get("show_hidden"):
                qs = qs.filter(is_hidden=False)
            return qs.prefetch_related(
                Prefetch(
                    "user_achievements",
                    queryset=UserAchievement.objects.filter(user=user),
                    to_attr="user_progress",
                )
            )
        return qs.filter(is_hidden=False)

    @action(detail=False, methods=["get"], permission_classes=[IsAuthenticated])
    def my_progress(self, request):
        user = request.user
        achievements = Achievement.objects.filter(is_active=True)
        user_achievements = UserAchievement.objects.filter(user=user)

        data = []
        for ach in achievements:
            ua = user_achievements.filter(achievement=ach).first()
            data.append({
                "achievement": AchievementSerializer(ach).data,
                "unlocked_at": ua.unlocked_at if ua else None,
                "progress_percentage": float(ua.progress_percentage) if ua else 0.0,
                "is_unlocked": ua is not None,
            })

        return Response(data)


class GamificationDashboardView(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    def list(self, request):
        user = request.user
        today = timezone.now().date()

        total_xp = (
            XpTransaction.objects.filter(user=user, transaction_type=XpTransaction.TransactionType.EARNED)
            .aggregate(total=Sum("amount"))["total"] or 0
        )
        current_level = Level.objects.filter(min_xp__lte=total_xp).order_by("-number").first()
        next_level = Level.objects.filter(min_xp__gt=total_xp).order_by("number").first()

        streak = Streak.objects.filter(user=user).first()
        recent_achievements = UserAchievement.objects.filter(user=user).select_related("achievement")[:5]
        daily_goals = DailyGoal.objects.filter(user=user, date=today).order_by("goal_type")

        current_rank = None
        rank_entry = LeaderboardEntry.objects.filter(
            user=user, leaderboard_type=LeaderboardEntry.LeaderboardType.ALL_TIME,
        ).first()
        if rank_entry:
            current_rank = rank_entry.rank

        xp_to_next_level = 0
        if next_level:
            xp_to_next_level = max(0, next_level.min_xp - total_xp)

        total_achievements = Achievement.objects.filter(is_active=True).count()
        unlocked_achievements = UserAchievement.objects.filter(user=user).count()

        data = GamificationDashboardSerializer({
            "total_xp": total_xp,
            "current_level": current_level,
            "next_level": next_level,
            "streak": streak,
            "recent_achievements": recent_achievements,
            "daily_goals": daily_goals,
            "current_rank": current_rank,
            "xp_to_next_level": xp_to_next_level,
            "total_achievements": total_achievements,
            "unlocked_achievements": unlocked_achievements,
        }).data

        return Response(data)


class LeaderboardView(viewsets.ViewSet):
    permission_classes = [AllowAny]

    def list(self, request):
        leaderboard_type = request.query_params.get("type", LeaderboardEntry.LeaderboardType.ALL_TIME)
        course_id = request.query_params.get("course")

        if leaderboard_type not in [t.value for t in LeaderboardEntry.LeaderboardType]:
            raise ValidationError({"type": _("Tipo de leaderboard inválido.")})

        queryset = LeaderboardEntry.objects.filter(leaderboard_type=leaderboard_type)
        if course_id:
            queryset = queryset.filter(course_id=course_id)
        queryset = queryset.select_related("user").order_by("rank")[:100]

        serializer = LeaderboardEntrySerializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"], permission_classes=[IsAuthenticated])
    def my_rank(self, request):
        leaderboard_type = request.query_params.get("type", LeaderboardEntry.LeaderboardType.ALL_TIME)
        entry = LeaderboardEntry.objects.filter(
            user=request.user, leaderboard_type=leaderboard_type,
        ).first()
        if not entry:
            return Response(
                {"detail": _("Ainda não tem classificação.")},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(LeaderboardEntrySerializer(entry).data)


class DailyGoalViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return DailyGoalCreateSerializer
        return DailyGoalSerializer

    def get_queryset(self):
        today = timezone.now().date()
        days_back = int(self.request.query_params.get("days", 7))
        start_date = today - timedelta(days=days_back)
        return DailyGoal.objects.filter(user=self.request.user, date__gte=start_date).order_by("-date", "goal_type")

    def perform_create(self, serializer):
        today = timezone.now().date()
        DailyGoal.objects.update_or_create(
            user=self.request.user,
            date=today,
            goal_type=serializer.validated_data["goal_type"],
            defaults={"target_value": serializer.validated_data["target_value"]},
        )

    @action(detail=True, methods=["post"])
    def mark_complete(self, request, pk=None):
        goal = self.get_object()
        if goal.is_completed:
            return Response({"detail": _("Meta já foi concluída.")}, status=status.HTTP_400_BAD_REQUEST)

        goal.current_value = goal.target_value
        goal.is_completed = True
        goal.completed_at = timezone.now()
        goal.save(update_fields=["current_value", "is_completed", "completed_at"])

        return Response(DailyGoalSerializer(goal).data)

    @action(detail=True, methods=["post"])
    def update_progress(self, request, pk=None):
        goal = self.get_object()
        increment = request.data.get("increment", 1)

        if goal.is_completed:
            return Response({"detail": _("Meta já foi concluída.")}, status=status.HTTP_400_BAD_REQUEST)

        goal.current_value = min(goal.current_value + increment, goal.target_value)
        if goal.current_value >= goal.target_value:
            goal.is_completed = True
            goal.completed_at = timezone.now()
        goal.save(update_fields=["current_value", "is_completed", "completed_at"])

        return Response(DailyGoalSerializer(goal).data)


class StreakView(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    def list(self, request):
        streak, created = Streak.objects.get_or_create(user=request.user)
        return Response(StreakSerializer(streak).data)

    @action(detail=False, methods=["post"])
    def update_streak(self, request):
        today = timezone.now().date()
        streak, created = Streak.objects.get_or_create(user=request.user)

        if streak.last_activity_date == today:
            return Response(
                {"detail": _("Actividade já registada hoje."), "streak": StreakSerializer(streak).data},
            )

        if streak.last_activity_date:
            delta = today - streak.last_activity_date
            if delta == timedelta(days=1):
                streak.current_streak += 1
            elif delta > timedelta(days=1):
                if streak.streak_freeze > 0:
                    streak.streak_freeze -= 1
                    streak.current_streak += 1
                else:
                    streak.current_streak = 1
        else:
            streak.current_streak = 1

        streak.last_activity_date = today
        if streak.current_streak > streak.longest_streak:
            streak.longest_streak = streak.current_streak
        streak.save()

        return Response(StreakSerializer(streak).data)


class XpHistoryView(viewsets.ReadOnlyModelViewSet):
    serializer_class = XpTransactionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = XpTransaction.objects.filter(user=self.request.user)
        source = self.request.query_params.get("source")
        transaction_type = self.request.query_params.get("transaction_type")
        days = self.request.query_params.get("days")

        if source:
            qs = qs.filter(source=source)
        if transaction_type:
            qs = qs.filter(transaction_type=transaction_type)
        if days:
            from django.utils import timezone
            cutoff = timezone.now() - timedelta(days=int(days))
            qs = qs.filter(created_at__gte=cutoff)

        return qs.select_related("user")[:200]
