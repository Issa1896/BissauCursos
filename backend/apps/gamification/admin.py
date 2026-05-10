from django.contrib import admin
from django.utils.translation import gettext_lazy as _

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


@admin.register(Level)
class LevelAdmin(admin.ModelAdmin):
    list_display = ["number", "title", "min_xp", "badge_color"]
    list_filter = ["created_at"]
    search_fields = ["title"]
    list_editable = ["min_xp"]
    ordering = ["number"]


@admin.register(Achievement)
class AchievementAdmin(admin.ModelAdmin):
    list_display = [
        "code", "title", "category", "xp_reward", "points_reward",
        "is_hidden", "is_active", "order",
    ]
    list_filter = ["category", "is_hidden", "is_active"]
    search_fields = ["code", "title", "description"]
    list_editable = ["is_hidden", "is_active", "order", "xp_reward"]
    prepopulated_fields = {"code": ("title",)}
    ordering = ["order"]


@admin.register(UserAchievement)
class UserAchievementAdmin(admin.ModelAdmin):
    list_display = ["user", "achievement", "unlocked_at", "progress_percentage", "is_notified"]
    list_filter = ["is_notified", "unlocked_at"]
    search_fields = ["user__full_name", "user__email", "achievement__title"]
    date_hierarchy = "unlocked_at"


@admin.register(XpTransaction)
class XpTransactionAdmin(admin.ModelAdmin):
    list_display = ["user", "amount", "balance_after", "transaction_type", "source", "description", "created_at"]
    list_filter = ["transaction_type", "source", "created_at"]
    search_fields = ["user__full_name", "user__email", "description"]
    date_hierarchy = "created_at"
    readonly_fields = ["balance_after", "created_at"]


@admin.register(Streak)
class StreakAdmin(admin.ModelAdmin):
    list_display = ["user", "current_streak", "longest_streak", "last_activity_date", "streak_freeze"]
    list_filter = ["last_activity_date"]
    search_fields = ["user__full_name", "user__email"]


@admin.register(DailyGoal)
class DailyGoalAdmin(admin.ModelAdmin):
    list_display = ["user", "date", "goal_type", "target_value", "current_value", "is_completed", "completed_at"]
    list_filter = ["is_completed", "goal_type", "date"]
    search_fields = ["user__full_name", "user__email"]
    date_hierarchy = "date"


@admin.register(LeaderboardEntry)
class LeaderboardEntryAdmin(admin.ModelAdmin):
    list_display = ["rank", "user", "score", "leaderboard_type", "course", "week_start", "month"]
    list_filter = ["leaderboard_type"]
    search_fields = ["user__full_name", "user__email"]
    ordering = ["leaderboard_type", "rank"]


@admin.register(RankingHistory)
class RankingHistoryAdmin(admin.ModelAdmin):
    list_display = ["user", "rank", "score", "leaderboard_type", "period_start", "period_end"]
    list_filter = ["leaderboard_type", "period_start"]
    search_fields = ["user__full_name", "user__email"]
