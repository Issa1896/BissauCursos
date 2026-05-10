from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from .models import Notification, NotificationPreference

User = get_user_model()


class NotificationModelTest(TestCase):
    """Testes do modelo Notification."""

    def setUp(self):
        self.user = User.objects.create_user(
            email="user@test.com", password="testpass123"
        )
        self.notification = Notification.objects.create(
            user=self.user,
            notification_type=Notification.NotificationType.SYSTEM,
            title="Bem-vindo",
            message="Bem-vindo à plataforma!",
        )

    def test_notification_creation(self):
        self.assertEqual(Notification.objects.count(), 1)
        self.assertEqual(str(self.notification), "[Sistema] Bem-vindo")

    def test_mark_as_read(self):
        self.notification.mark_as_read()
        self.notification.refresh_from_db()
        self.assertTrue(self.notification.is_read)
        self.assertIsNotNone(self.notification.read_at)


class NotificationAPITest(TestCase):
    """Testes da API de notificações."""

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="user@test.com", password="testpass123"
        )
        self.notification = Notification.objects.create(
            user=self.user,
            notification_type=Notification.NotificationType.SYSTEM,
            title="Bem-vindo",
            message="Bem-vindo à plataforma!",
        )

    def test_list_notifications_authenticated(self):
        self.client.force_authenticate(user=self.user)
        url = reverse("notifications:notification-list")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)

    def test_unread_count(self):
        self.client.force_authenticate(user=self.user)
        url = reverse("notifications:unread-count-list")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["unread_count"], 1)

    def test_mark_read(self):
        self.client.force_authenticate(user=self.user)
        url = reverse("notifications:notification-mark-read")
        response = self.client.post(url, {"mark_all": True}, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.notification.refresh_from_db()
        self.assertTrue(self.notification.is_read)

    def test_notification_preferences(self):
        self.client.force_authenticate(user=self.user)
        url = reverse("notifications:notification-preference-list")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("email_notifications", response.data)

    def test_unauthenticated_blocked(self):
        url = reverse("notifications:notification-list")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
