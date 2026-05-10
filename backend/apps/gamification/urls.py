from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r"levels", views.LevelViewSet, basename="level")
router.register(r"achievements", views.AchievementViewSet, basename="achievement")
router.register(r"dashboard", views.GamificationDashboardView, basename="gamification-dashboard")
router.register(r"leaderboard", views.LeaderboardView, basename="leaderboard")
router.register(r"goals", views.DailyGoalViewSet, basename="daily-goal")
router.register(r"streak", views.StreakView, basename="streak")
router.register(r"xp-history", views.XpHistoryView, basename="xp-history")

app_name = "gamification"

urlpatterns = router.urls
