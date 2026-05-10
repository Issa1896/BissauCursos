from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import (
    Achievement,
    DailyGoal,
    LeaderboardEntry,
    Level,
    Streak,
    UserAchievement,
    XpTransaction,
)

User = get_user_model()


def create_student(email="student@test.com", **kwargs):
    return User.objects.create_user(
        email=email, password="testpass123",
        full_name="Estudante Teste", is_student=True, **kwargs,
    )


def create_level(**kwargs):
    defaults = {"number": 1, "title": "Iniciante", "min_xp": 0, "badge_color": "#006b3e"}
    defaults.update(kwargs)
    return Level.objects.create(**defaults)


def create_achievement(**kwargs):
    defaults = {
        "code": "first-lesson",
        "title": "Primeira Aula",
        "category": Achievement.Category.LESSONS,
        "xp_reward": 10,
    }
    defaults.update(kwargs)
    return Achievement.objects.create(**defaults)


class LevelModelTest(TestCase):
    def setUp(self):
        self.level = create_level()

    def test_create_level(self):
        self.assertEqual(str(self.level), "Nível 1 — Iniciante")


class AchievementModelTest(TestCase):
    def setUp(self):
        self.achievement = create_achievement()

    def test_create_achievement(self):
        self.assertEqual(self.achievement.code, "first-lesson")


class XpTransactionModelTest(TestCase):
    def setUp(self):
        self.user = create_student()
        self.txn = XpTransaction.objects.create(
            user=self.user, amount=10, balance_after=10,
            transaction_type=XpTransaction.TransactionType.EARNED,
            source=XpTransaction.Source.LESSON_COMPLETED,
        )

    def test_create_transaction(self):
        self.assertEqual(self.txn.amount, 10)
        self.assertIn("10 XP", str(self.txn))


class StreakModelTest(TestCase):
    def setUp(self):
        self.user = create_student()
        self.streak = Streak.objects.create(user=self.user, current_streak=5, longest_streak=10)

    def test_streak_values(self):
        self.assertEqual(self.streak.current_streak, 5)
        self.assertEqual(self.streak.longest_streak, 10)


class DailyGoalModelTest(TestCase):
    def setUp(self):
        self.user = create_student()
        self.goal = DailyGoal.objects.create(
            user=self.user, date="2026-05-08",
            goal_type=DailyGoal.GoalType.LESSONS,
            target_value=3,
        )

    def test_goal_creation(self):
        self.assertFalse(self.goal.is_completed)
        self.assertEqual(self.goal.current_value, 0)

    def test_goal_completion(self):
        self.goal.current_value = 3
        self.goal.is_completed = True
        self.goal.save()
        self.assertTrue(self.goal.is_completed)


class LeaderboardEntryModelTest(TestCase):
    def setUp(self):
        self.user = create_student()
        self.entry = LeaderboardEntry.objects.create(
            user=self.user,
            leaderboard_type=LeaderboardEntry.LeaderboardType.ALL_TIME,
            score=100,
            rank=1,
        )

    def test_leaderboard_entry(self):
        self.assertEqual(self.entry.rank, 1)
        self.assertIn("#1", str(self.entry))


class GamificationAPITest(APITestCase):
    def setUp(self):
        self.user = create_student()
        self.level = create_level()
        self.achievement = create_achievement()
        self.txn = XpTransaction.objects.create(
            user=self.user, amount=50, balance_after=50,
            transaction_type=XpTransaction.TransactionType.EARNED,
            source=XpTransaction.Source.LESSON_COMPLETED,
        )

    def test_dashboard_requires_auth(self):
        response = self.client.get(reverse("gamification-dashboard-list"))
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_dashboard_authenticated(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.get(reverse("gamification-dashboard-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("total_xp", response.data)
        self.assertEqual(response.data["total_xp"], 50)

    def test_levels_public(self):
        response = self.client.get(reverse("level-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)

    def test_leaderboard_public(self):
        LeaderboardEntry.objects.create(
            user=self.user,
            leaderboard_type=LeaderboardEntry.LeaderboardType.ALL_TIME,
            score=50, rank=1,
        )
        response = self.client.get(reverse("leaderboard-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_streak_requires_auth(self):
        response = self.client.get(reverse("streak-list"))
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_streak_authenticated(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.get(reverse("streak-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["current_streak"], 0)

    def test_daily_goals_authenticated(self):
        DailyGoal.objects.create(
            user=self.user, date="2026-05-08",
            goal_type=DailyGoal.GoalType.LESSONS,
            target_value=3,
        )
        self.client.force_authenticate(user=self.user)
        response = self.client.get(reverse("daily-goal-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)

    def test_xp_history(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.get(reverse("xp-history-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)

    def test_my_progress(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.get(reverse("achievement-my-progress"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_mark_goal_complete(self):
        goal = DailyGoal.objects.create(
            user=self.user, date="2026-05-08",
            goal_type=DailyGoal.GoalType.LESSONS,
            target_value=3, current_value=3,
        )
        self.client.force_authenticate(user=self.user)
        response = self.client.post(
            reverse("daily-goal-mark-complete", kwargs={"pk": goal.pk})
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)  # already 100%

    def test_achievements_public(self):
        response = self.client.get(reverse("achievement-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
