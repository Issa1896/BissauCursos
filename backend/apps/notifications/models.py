from django.conf import settings
from django.db import models
from django.utils.translation import gettext_lazy as _


class Notification(models.Model):
    """Notificação para um utilizador."""

    class NotificationType(models.TextChoices):
        SYSTEM = "system", _("Sistema")
        COURSE = "course", _("Curso")
        PAYMENT = "payment", _("Pagamento")
        CERTIFICATE = "certificate", _("Certificado")
        ACHIEVEMENT = "achievement", _("Conquista")
        COMMUNITY = "community", _("Comunidade")
        PROMOTIONAL = "promotional", _("Promocional")
        REMINDER = "reminder", _("Lembrete")

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
        verbose_name=_("Utilizador"),
    )
    notification_type = models.CharField(
        max_length=20, choices=NotificationType.choices, default=NotificationType.SYSTEM,
        verbose_name=_("Tipo de notificação"),
    )
    title = models.CharField(max_length=255, verbose_name=_("Título"))
    message = models.TextField(verbose_name=_("Mensagem"))
    action_url = models.CharField(max_length=500, blank=True, null=True, verbose_name=_("URL de acção"))
    icon = models.CharField(max_length=50, blank=True, default="", verbose_name=_("Ícone"))
    image = models.URLField(max_length=500, blank=True, null=True, verbose_name=_("Imagem"))
    is_read = models.BooleanField(default=False, verbose_name=_("Lida"))
    read_at = models.DateTimeField(null=True, blank=True, verbose_name=_("Lida em"))
    metadata = models.JSONField(default=dict, blank=True, verbose_name=_("Metadados"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))

    class Meta:
        verbose_name = _("Notificação")
        verbose_name_plural = _("Notificações")
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "is_read"]),
            models.Index(fields=["user", "notification_type"]),
            models.Index(fields=["created_at"]),
        ]

    def __str__(self) -> str:
        return f"[{self.get_notification_type_display()}] {self.title}"

    def mark_as_read(self) -> None:
        """Marca a notificação como lida."""
        from django.utils import timezone
        self.is_read = True
        self.read_at = timezone.now()
        self.save(update_fields=["is_read", "read_at"])


class NotificationPreference(models.Model):
    """Preferências de notificação do utilizador."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notification_preferences",
        verbose_name=_("Utilizador"),
    )
    email_notifications = models.BooleanField(default=True, verbose_name=_("Notificações por email"))
    push_notifications = models.BooleanField(default=True, verbose_name=_("Notificações push"))
    sms_notifications = models.BooleanField(default=False, verbose_name=_("Notificações SMS"))
    course_updates = models.BooleanField(default=True, verbose_name=_("Actualizações de cursos"))
    payment_alerts = models.BooleanField(default=True, verbose_name=_("Alertas de pagamento"))
    achievement_alerts = models.BooleanField(default=True, verbose_name=_("Alertas de conquistas"))
    marketing_emails = models.BooleanField(default=False, verbose_name=_("Emails de marketing"))
    daily_digest = models.BooleanField(default=False, verbose_name=_("Digest diário"))
    weekly_digest = models.BooleanField(default=True, verbose_name=_("Digest semanal"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Actualizado em"))

    class Meta:
        verbose_name = _("Preferência de Notificação")
        verbose_name_plural = _("Preferências de Notificações")

    def __str__(self) -> str:
        return f"Preferências de {self.user.full_name}"


class EmailLog(models.Model):
    """Registo de envio de email."""

    class Status(models.TextChoices):
        SENT = "sent", _("Enviado")
        FAILED = "failed", _("Falhou")
        BOUNCED = "bounced", _("Rejeitado")

    recipient = models.EmailField(verbose_name=_("Destinatário"))
    subject = models.CharField(max_length=255, verbose_name=_("Assunto"))
    body = models.TextField(verbose_name=_("Corpo"))
    template_used = models.CharField(max_length=255, blank=True, default="", verbose_name=_("Template usado"))
    status = models.CharField(
        max_length=10, choices=Status.choices, default=Status.SENT, verbose_name=_("Estado")
    )
    error_message = models.TextField(blank=True, default="", verbose_name=_("Mensagem de erro"))
    sent_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Enviado em"))

    class Meta:
        verbose_name = _("Registo de Email")
        verbose_name_plural = _("Registos de Emails")
        ordering = ["-sent_at"]

    def __str__(self) -> str:
        return f"{self.subject} → {self.recipient} ({self.get_status_display()})"
