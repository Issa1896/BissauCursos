from django.db.models.signals import post_save, post_delete
from django.contrib.auth.signals import user_logged_in, user_logged_out
from django.dispatch import receiver
from django.conf import settings
from django.utils import timezone
from .services import AuditService


@receiver(post_save, sender=settings.AUTH_USER_MODEL)
def create_notification_preferences(sender, instance, created, **kwargs):
    if not created:
        return
    try:
        from apps.notifications.models import NotificationPreference
        NotificationPreference.objects.get_or_create(user=instance)
    except ImportError:
        pass
    except Exception:
        pass


@receiver(user_logged_in)
def log_user_login(sender, request, user, **kwargs):
    AuditService.log_action(
        user=user,
        action="LOGIN",
        model_name=user.__class__.__name__,
        object_id=user.pk,
        request=request,
    )


@receiver(user_logged_out)
def log_user_logout(sender, request, user, **kwargs):
    if not user:
        return
    AuditService.log_action(
        user=user,
        action="LOGOUT",
        model_name=user.__class__.__name__,
        object_id=user.pk,
        request=request,
    )
