from django.utils.translation import gettext_lazy as _
from rest_framework import serializers

from .models import EmailLog, Notification, NotificationPreference


class NotificationSerializer(serializers.ModelSerializer):
    """Serializer de notificação."""

    time_ago = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = [
            "id", "user", "notification_type", "title", "message",
            "action_url", "icon", "image",
            "is_read", "read_at", "metadata",
            "time_ago", "created_at",
        ]
        read_only_fields = ["is_read", "read_at", "created_at"]

    def get_time_ago(self, obj: Notification) -> str:
        """Retorna tempo decorrido desde a criação."""
        from django.utils import timezone
        delta = timezone.now() - obj.created_at
        if delta.days > 0:
            return f"{delta.days}d atrás"
        if delta.seconds >= 3600:
            return f"{delta.seconds // 3600}h atrás"
        if delta.seconds >= 60:
            return f"{delta.seconds // 60}min atrás"
        return "agora"


class NotificationMarkReadSerializer(serializers.Serializer):
    """Serializer para marcar notificações como lidas."""

    ids = serializers.ListField(
        child=serializers.IntegerField(), required=False, help_text=_("Lista de IDs. Omite para marcar todas.")
    )
    mark_all = serializers.BooleanField(default=False, help_text=_("Marca todas como lidas."))


class NotificationPreferenceSerializer(serializers.ModelSerializer):
    """Serializer de preferências de notificação."""

    class Meta:
        model = NotificationPreference
        exclude = ["user", "created_at", "updated_at"]


class EmailLogSerializer(serializers.ModelSerializer):
    """Serializer de registo de email (apenas admin)."""

    class Meta:
        model = EmailLog
        fields = "__all__"
        read_only_fields = ["sent_at"]
