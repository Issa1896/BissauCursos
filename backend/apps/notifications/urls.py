from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r"notifications", views.NotificationViewSet, basename="notification")
router.register(r"preferences", views.NotificationPreferenceView, basename="notification-preference")
router.register(r"unread-count", views.UnreadCountView, basename="unread-count")

app_name = "notifications"

urlpatterns = [
    path("", include(router.urls)),
]
