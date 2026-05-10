from celery import shared_task
from django.contrib.auth import get_user_model
from django.utils import timezone

User = get_user_model()


@shared_task
def send_notification(notification_id: int, send_email: bool = False) -> None:
    """
    Cria e opcionalmente envia email/push/SMS para uma notificação.
    """
    from .models import EmailLog, Notification

    try:
        notification = Notification.objects.select_related("user").get(id=notification_id)
    except Notification.DoesNotExist:
        return

    # Se preferir email, enviar
    if send_email and notification.user.email:
        prefs = getattr(notification.user, "notification_preferences", None)
        if prefs and prefs.email_notifications:
            try:
                from django.core.mail import send_mail

                send_mail(
                    subject=notification.title,
                    message=notification.message,
                    from_email=None,
                    recipient_list=[notification.user.email],
                    fail_silently=True,
                )
                EmailLog.objects.create(
                    recipient=notification.user.email,
                    subject=notification.title,
                    body=notification.message,
                    template_used="notification_email",
                    status=EmailLog.Status.SENT,
                )
            except Exception as e:
                EmailLog.objects.create(
                    recipient=notification.user.email,
                    subject=notification.title,
                    body=notification.message,
                    template_used="notification_email",
                    status=EmailLog.Status.FAILED,
                    error_message=str(e),
                )


@shared_task
def send_bulk_notification(
    user_ids: list[int],
    notification_type: str,
    title: str,
    message: str,
    action_url: str | None = None,
) -> int:
    """
    Envia notificação em massa para múltiplos utilizadores.
    """
    from .models import Notification

    users = User.objects.filter(id__in=user_ids, is_active=True)
    notifications = [
        Notification(
            user=user,
            notification_type=notification_type,
            title=title,
            message=message,
            action_url=action_url,
        )
        for user in users
    ]
    batch = Notification.objects.bulk_create(notifications)
    return len(batch)


@shared_task
def send_daily_digest() -> int:
    """
    Envia digest diário para utilizadores que optaram por recebê-lo.
    """
    from .models import Notification, NotificationPreference

    users = User.objects.filter(
        notification_preferences__daily_digest=True,
        is_active=True,
    )

    sent_count = 0
    for user in users:
        unread = Notification.objects.filter(user=user, is_read=False, created_at__date=timezone.now().date())
        if unread.exists():
            from django.core.mail import send_mail

            message_lines = [f"Tem {unread.count()} notificação(ões) não lida(s):"]
            for n in unread[:20]:
                message_lines.append(f"  • {n.title}")
            message_lines.append("")
            message_lines.append("Entre na plataforma para ver todas as notificações.")

            send_mail(
                subject=f"BissauCursos — Resumo diário ({timezone.now().date()})",
                message="\n".join(message_lines),
                from_email=None,
                recipient_list=[user.email],
                fail_silently=True,
            )
            sent_count += 1

    return sent_count


@shared_task
def send_weekly_digest() -> int:
    """
    Envia digest semanal para utilizadores que optaram por recebê-lo.
    """
    from .models import Notification, NotificationPreference

    users = User.objects.filter(
        notification_preferences__weekly_digest=True,
        is_active=True,
    )

    sent_count = 0
    week_ago = timezone.now() - timezone.timedelta(days=7)

    for user in users:
        recent = Notification.objects.filter(
            user=user, created_at__gte=week_ago
        )
        if recent.exists():
            from django.core.mail import send_mail

            message_lines = [
                f"Na última semana recebeu {recent.count()} notificação(ões):",
            ]
            for n in recent[:30]:
                message_lines.append(f"  • [{n.get_notification_type_display()}] {n.title}")
            message_lines.append("")
            message_lines.append("Entre na plataforma para ver detalhes.")

            send_mail(
                subject=f"BissauCursos — Resumo semanal ({timezone.now().date()})",
                message="\n".join(message_lines),
                from_email=None,
                recipient_list=[user.email],
                fail_silently=True,
            )
            sent_count += 1

    return sent_count


@shared_task
def send_course_reminder(enrollment_id: int) -> None:
    """
    Envia lembrete sobre continuação de curso.
    """
    from apps.courses.models import Enrollment

    try:
        enrollment = Enrollment.objects.select_related("student", "course").get(id=enrollment_id)
    except Enrollment.DoesNotExist:
        return

    if enrollment.is_completed:
        return

    from .models import Notification

    notification = Notification.objects.create(
        user=enrollment.student,
        notification_type=Notification.NotificationType.REMINDER,
        title=f"Continue o curso: {enrollment.course.title}",
        message=(
            f"O seu progresso em {enrollment.course.title} é de "
            f"{enrollment.progress_percentage}%. Continue de onde parou!"
        ),
        action_url=f"/courses/{enrollment.course.slug}/",
    )

    send_notification.delay(notification.id, send_email=True)


@shared_task
def send_payment_reminder(user_id: int, course_title: str, days_overdue: int = 3) -> None:
    """
    Envia lembrete de pagamento pendente.
    """
    try:
        user = User.objects.get(id=user_id, is_active=True)
    except User.DoesNotExist:
        return

    from .models import Notification

    notification = Notification.objects.create(
        user=user,
        notification_type=Notification.NotificationType.PAYMENT,
        title="Lembrete de pagamento",
        message=(
            f"O pagamento do curso '{course_title}' está pendente há {days_overdue} dia(s). "
            "Regularize para continuar a ter acesso."
        ),
        action_url="/payments/",
    )

    send_notification.delay(notification.id, send_email=True)


@shared_task
def cleanup_old_notifications(days: int = 90) -> int:
    """
    Apaga notificações lidas com mais de N dias.
    """
    from .models import Notification

    threshold = timezone.now() - timezone.timedelta(days=days)
    deleted, _ = Notification.objects.filter(is_read=True, created_at__lt=threshold).delete()
    return deleted
