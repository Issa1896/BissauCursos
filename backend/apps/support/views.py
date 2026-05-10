from django.contrib.auth import get_user_model
from django.db.models import Count, Q
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.utils.translation import gettext_lazy as _
from django.views.decorators.cache import cache_page
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle

from .models import ContactMessage, FAQ, FAQCategory, SupportTicket, TicketMessage
from .serializers import (
    ContactSerializer,
    FAQCategorySerializer,
    FAQSerializer,
    SupportTicketCreateSerializer,
    SupportTicketSerializer,
    TicketMessageCreateSerializer,
    TicketMessageSerializer,
)

User = get_user_model()


class ContactThrottle(AnonRateThrottle):
    rate = "5/hour"


class FAQCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet apenas leitura para categorias de FAQ."""

    queryset = FAQCategory.objects.all()
    serializer_class = FAQCategorySerializer
    permission_classes = [AllowAny]

    @method_decorator(cache_page(60 * 30))
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)


class FAQViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet apenas leitura para FAQs, filtráveis por categoria."""

    serializer_class = FAQSerializer
    permission_classes = [AllowAny]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ["category__slug"]
    ordering_fields = ["order", "question"]

    def get_queryset(self):
        return FAQ.objects.filter(is_published=True).select_related("category")

    @method_decorator(cache_page(60 * 30))
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)


class SupportTicketViewSet(viewsets.ModelViewSet):
    """
    ViewSet de tickets de suporte.
    - Utilizadores vêem apenas os seus tickets
    - Staff vê todos
    """

    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ["status", "priority", "category"]
    search_fields = ["subject", "message"]
    ordering_fields = ["created_at", "updated_at", "priority", "status"]
    ordering = ["-created_at"]

    def get_serializer_class(self):
        if self.action == "create":
            return SupportTicketCreateSerializer
        return SupportTicketSerializer

    def get_permissions(self):
        if self.action in ("update", "partial_update", "destroy"):
            return [permissions.IsAuthenticated(), IsAdminUser()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return SupportTicket.objects.select_related("user", "assigned_to").prefetch_related("messages")
        return SupportTicket.objects.filter(user=user).select_related("user").prefetch_related("messages")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated])
    def close(self, request, pk=None):
        """Fecha o ticket."""
        ticket = self.get_object()
        ticket.status = SupportTicket.Status.CLOSED
        ticket.closed_at = timezone.now()
        ticket.save(update_fields=["status", "closed_at"])
        return Response({"detail": _("Ticket fechado com sucesso.")}, status=status.HTTP_200_OK)

    @action(detail=True, methods=["post"], permission_classes=[IsAdminUser])
    def assign(self, request, pk=None):
        """Atribui ticket a um membro da equipa."""
        ticket = self.get_object()
        user_id = request.data.get("user_id")
        try:
            user = User.objects.get(id=user_id, is_staff=True)
        except User.DoesNotExist:
            return Response({"detail": _("Utilizador staff não encontrado.")}, status=status.HTTP_400_BAD_REQUEST)
        ticket.assigned_to = user
        ticket.status = SupportTicket.Status.PENDING
        ticket.save(update_fields=["assigned_to", "status"])
        return Response({"detail": _(f"Ticket atribuído a {user.full_name}.")}, status=status.HTTP_200_OK)


class TicketMessageViewSet(viewsets.ModelViewSet):
    """
    ViewSet de mensagens de tickets.
    - List: mensagens de um ticket específico
    - Create: responder a um ticket
    """

    serializer_class = TicketMessageSerializer
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action == "create":
            return TicketMessageCreateSerializer
        return TicketMessageSerializer

    def get_queryset(self):
        ticket_id = self.request.query_params.get("ticket")
        queryset = TicketMessage.objects.select_related("user", "ticket")
        if ticket_id:
            ticket = SupportTicket.objects.get(id=ticket_id)
            if ticket.user == self.request.user or self.request.user.is_staff:
                queryset = queryset.filter(ticket_id=ticket_id)
        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ContactView(viewsets.ViewSet):
    """ViewSet para formulário de contacto público com rate limit."""

    throttle_classes = [ContactThrottle]
    permission_classes = [AllowAny]

    def create(self, request):
        serializer = ContactSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"detail": _("Mensagem enviada com sucesso. Entraremos em contacto brevemente.")},
            status=status.HTTP_201_CREATED,
        )


class SupportDashboardView(viewsets.ViewSet):
    """Dashboard de suporte para administradores com estatísticas."""

    permission_classes = [IsAdminUser]

    def list(self, request):
        total = SupportTicket.objects.count()
        open_tickets = SupportTicket.objects.filter(status=SupportTicket.Status.OPEN).count()
        pending = SupportTicket.objects.filter(status=SupportTicket.Status.PENDING).count()
        answered = SupportTicket.objects.filter(status=SupportTicket.Status.ANSWERED).count()
        closed = SupportTicket.objects.filter(status=SupportTicket.Status.CLOSED).count()
        unread_messages = ContactMessage.objects.filter(is_read=False).count()

        tickets_by_category = SupportTicket.objects.values("category").annotate(
            count=Count("id")
        )

        return Response({
            "total": total,
            "open": open_tickets,
            "pending": pending,
            "answered": answered,
            "closed": closed,
            "unread_contacts": unread_messages,
            "by_category": tickets_by_category,
        })
