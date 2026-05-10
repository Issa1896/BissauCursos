from django.contrib import admin
from django.utils.translation import gettext_lazy as _

from .models import EmailLog, Notification, NotificationPreference


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    """Admin de notificações com filtros e acções."""

    list_display = [
        "title", "user", "notification_type", "is_read",
        "created_at", "truncated_message",
    ]
    list_filter = ["is_read", "notification_type", "created_at"]
    search_fields = ["title", "message", "user__full_name", "user__email"]
    list_editable = ["is_read"]
    date_hierarchy = "created_at"
    ordering = ["-created_at"]
    readonly_fields = ["user", "title", "message", "notification_type", "created_at", "read_at"]

    fieldsets = (
        (
            _("Notificação"),
            {
                "fields": (
                    "user", "notification_type", "title", "message",
                )
            },
        ),
        (
            _("Acção"),
            {"fields": ("action_url", "icon", "image")},
        ),
        (
            _("Estado"),
            {"fields": ("is_read", "read_at", "metadata")},
        ),
        (
            _("Datas"),
            {"fields": ("created_at",), "classes": ("collapse",)},
        ),
    )

    actions = ["mark_as_read", "mark_as_unread", "resend_notification"]

    def truncated_message(self, obj: Notification) -> str:
        return obj.message[:75] + "..." if len(obj.message) > 75 else obj.message

    truncated_message.short_description = _("Mensagem")

    def mark_as_read(self, request, queryset):
        from django.utils import timezone
        updated = queryset.update(is_read=True, read_at=timezone.now())
        self.message_user(request, _(f"{updated} notificação(ões) marcada(s) como lida(s)."))

    mark_as_read.short_description = _("Marcar como lidas")

    def mark_as_unread(self, request, queryset):
        updated = queryset.update(is_read=False, read_at=None)
        self.message_user(request, _(f"{updated} notificação(ões) marcada(s) como não lida(s)."))

    mark_as_unread.short_description = _("Marcar como não lidas")

    def resend_notification(self, request, queryset):
        from .tasks import send_notification
        for notification in queryset:
            send_notification.delay(notification.id)
        self.message_user(request, _(f"{queryset.count()} notificação(ões) reenviada(s)."))

    resend_notification.short_description = _("Reenviar notificações")


@admin.register(NotificationPreference)
class NotificationPreferenceAdmin(admin.ModelAdmin):
    """Admin de preferências de notificação."""

    list_display = [
        "user", "email_notifications", "push_notifications",
        "daily_digest", "weekly_digest",
    ]
    list_filter = [
        "email_notifications", "push_notifications", "sms_notifications",
        "daily_digest", "weekly_digest",
    ]
    search_fields = ["user__full_name", "user__email"]


@admin.register(EmailLog)
class EmailLogAdmin(admin.ModelAdmin):
    """Admin de registo de emails."""

    list_display = ["recipient", "subject", "status", "template_used", "sent_at"]
    list_filter = ["status", "template_used", "sent_at"]
    search_fields = ["recipient", "subject", "error_message"]
    date_hierarchy = "sent_at"
    readonly_fields = ["recipient", "subject", "body", "template_used", "status", "error_message", "sent_at"]
