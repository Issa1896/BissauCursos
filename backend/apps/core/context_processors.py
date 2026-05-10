from .models import SiteSetting


def site_settings(request):
    public_settings = SiteSetting.objects.filter(is_public=True).values("key", "value")
    return {
        "site_settings": {s["key"]: s["value"] for s in public_settings},
    }


def notification_count(request):
    if not request.user.is_authenticated:
        return {"unread_notifications_count": 0}
    try:
        from apps.notifications.models import Notification

        count = Notification.objects.filter(
            recipient=request.user, read_at__isnull=True
        ).count()
    except Exception:
        count = 0
    return {"unread_notifications_count": count}
