from django.utils.translation import gettext_lazy as _
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from rest_framework.response import Response

from .models import Notification, NotificationPreference
from .serializers import (
    NotificationMarkReadSerializer,
    NotificationPreferenceSerializer,
    NotificationSerializer,
)


class NotificationViewSet(viewsets.ModelViewSet):
    """
    ViewSet de notificações do utilizador autenticado.
    - List: notificações do utilizador
    - Mark as read: individual ou em massa
    - Delete: apagar notificação
    """

    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Notification.objects.filter(user=self.request.user)
        notification_type = self.request.query_params.get("type")
        if notification_type:
            queryset = queryset.filter(notification_type=notification_type)
        return queryset

    def perform_destroy(self, instance):
        if instance.user != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied(_("Não tem permissão para apagar esta notificação."))
        instance.delete()

    @action(detail=False, methods=["post"])
    def mark_read(self, request):
        """Marca notificações como lidas (individual ou todas)."""
        serializer = NotificationMarkReadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        queryset = Notification.objects.filter(user=request.user, is_read=False)

        if serializer.validated_data.get("mark_all") or not serializer.validated_data.get("ids"):
            count = queryset.update(is_read=True)
            return Response({"detail": _(f"{count} notificação(ões) marcada(s) como lida(s).")})

        ids = serializer.validated_data["ids"]
        count = queryset.filter(id__in=ids).update(is_read=True)
        return Response({"detail": _(f"{count} notificação(ões) marcada(s) como lida(s).")})

    @action(detail=True, methods=["post"])
    def mark_one_read(self, request, pk=None):
        """Marca uma notificação específica como lida."""
        notification = self.get_object()
        notification.mark_as_read()
        return Response(NotificationSerializer(notification).data)


class NotificationPreferenceView(viewsets.ViewSet):
    """ViewSet para obter/actualizar preferências de notificação."""

    permission_classes = [IsAuthenticated]

    def list(self, request):
        prefs, _ = NotificationPreference.objects.get_or_create(user=request.user)
        serializer = NotificationPreferenceSerializer(prefs)
        return Response(serializer.data)

    def update(self, request):
        prefs, _ = NotificationPreference.objects.get_or_create(user=request.user)
        serializer = NotificationPreferenceSerializer(prefs, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    @action(detail=False, methods=["put"])
    def update_preferences(self, request):
        """Alias para actualizar preferências."""
        return self.update(request)


class UnreadCountView(viewsets.ViewSet):
    """ViewSet que retorna contagem de notificações não lidas."""

    permission_classes = [IsAuthenticated]

    def list(self, request):
        count = Notification.objects.filter(user=request.user, is_read=False).count()
        return Response({"unread_count": count})
