from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _
from rest_framework import serializers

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

User = get_user_model()


class LevelSerializer(serializers.ModelSerializer):
    class Meta:
        model = Level
        fields = ["id", "number", "title", "min_xp", "badge_icon", "badge_color", "benefits"]


class AchievementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Achievement
        fields = [
            "id", "code", "title", "description", "badge_icon", "category",
            "xp_reward", "points_reward", "criteria", "is_hidden", "order",
        ]


class UserAchievementSerializer(serializers.ModelSerializer):
    achievement = AchievementSerializer(read_only=True)
    achievement_id = serializers.IntegerField(write_only=True)

    class Meta:
        model = UserAchievement
        fields = [
            "id", "user", "achievement", "achievement_id",
            "unlocked_at", "progress_percentage", "progress_data", "is_notified",
        ]
        read_only_fields = ["unlocked_at", "is_notified"]


class UserAchievementDetailSerializer(serializers.ModelSerializer):
    achievement = AchievementSerializer(read_only=True)

    class Meta:
        model = UserAchievement
        fields = [
            "achievement", "unlocked_at", "progress_percentage", "progress_data",
        ]


class XpTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = XpTransaction
        fields = [
            "id", "user", "amount", "balance_after", "transaction_type",
            "source", "description", "reference_id", "created_at",
        ]
        read_only_fields = ["balance_after", "created_at"]


class StreakSerializer(serializers.ModelSerializer):
    class Meta:
        model = Streak
        fields = [
            "id", "user", "current_streak", "longest_streak",
            "last_activity_date", "streak_freeze", "updated_at",
        ]
        read_only_fields = ["current_streak", "longest_streak", "updated_at"]


class DailyGoalSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyGoal
        fields = [
            "id", "user", "date", "goal_type", "target_value",
            "current_value", "is_completed", "completed_at",
        ]
        read_only_fields = ["current_value", "is_completed", "completed_at"]


class DailyGoalCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyGoal
        fields = ["goal_type", "target_value"]


class LeaderboardEntrySerializer(serializers.ModelSerializer):
    user_full_name = serializers.CharField(source="user.full_name", read_only=True)
    user_avatar = serializers.CharField(source="user.avatar", read_only=True)
    user_level = serializers.IntegerField(source="user.level", read_only=True)

    class Meta:
        model = LeaderboardEntry
        fields = [
            "rank", "user", "user_full_name", "user_avatar", "user_level",
            "score", "leaderboard_type", "course",
        ]


class RankingHistorySerializer(serializers.ModelSerializer):
    user_full_name = serializers.CharField(source="user.full_name", read_only=True)

    class Meta:
        model = RankingHistory
        fields = [
            "user", "user_full_name", "score", "rank",
            "period_start", "period_end", "leaderboard_type",
        ]


class GamificationDashboardSerializer(serializers.Serializer):
    total_xp = serializers.IntegerField()
    current_level = LevelSerializer(allow_null=True)
    next_level = LevelSerializer(allow_null=True)
    streak = StreakSerializer(allow_null=True)
    recent_achievements = UserAchievementDetailSerializer(many=True)
    daily_goals = DailyGoalSerializer(many=True)
    current_rank = serializers.IntegerField(allow_null=True)
    xp_to_next_level = serializers.IntegerField()
    total_achievements = serializers.IntegerField()
    unlocked_achievements = serializers.IntegerField()
