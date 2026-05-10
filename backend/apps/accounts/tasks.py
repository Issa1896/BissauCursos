from datetime import timedelta

from celery import shared_task
from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.utils import timezone
from django.utils.translation import gettext_lazy as _
from rest_framework_simplejwt.token_blacklist.models import OutstandingToken

User = get_user_model()


@shared_task(name="send_welcome_email")
def send_welcome_email(user_id: int) -> None:
    """
    Envia email de boas-vindas após registo do utilizador.
    """
    try:
        user = User.objects.get(id=user_id, is_active=True)
    except User.DoesNotExist:
        return

    context = {
        "user": user,
        "site_name": "BissauCursos",
        "login_url": f"{settings.FRONTEND_URL}/auth/login",
    }

    subject = _("Bem-vindo ao BissauCursos!")
    html_message = render_to_string("emails/welcome.html", context)
    plain_message = render_to_string("emails/welcome.txt", context)

    send_mail(
        subject=subject,
        message=plain_message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        html_message=html_message,
        fail_silently=False,
    )


@shared_task(name="send_password_reset_email")
def send_password_reset_email(user_id: int, reset_link: str) -> None:
    """
    Envia email com link para redefinição de password.
    """
    try:
        user = User.objects.get(id=user_id, is_active=True)
    except User.DoesNotExist:
        return

    context = {
        "user": user,
        "reset_link": reset_link,
        "site_name": "BissauCursos",
    }

    subject = _("Redefinição de Password - BissauCursos")
    html_message = render_to_string("emails/password_reset.html", context)
    plain_message = render_to_string("emails/password_reset.txt", context)

    send_mail(
        subject=subject,
        message=plain_message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        html_message=html_message,
        fail_silently=False,
    )


@shared_task(name="cleanup_expired_tokens")
def cleanup_expired_tokens() -> int:
    """
    Remove tokens JWT expirados da blacklist.
    Executado periodicamente pelo celery beat.
    """
    cutoff = timezone.now() - timedelta(days=30)
    deleted_count, _ = OutstandingToken.objects.filter(expires_at__lt=cutoff).delete()
    return deleted_count
