from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _
from rest_framework import serializers

from .models import ContactMessage, FAQ, FAQCategory, SupportTicket, TicketMessage

User = get_user_model()


class FAQCategorySerializer(serializers.ModelSerializer):
    """Serializer de categoria de FAQ."""

    faq_count = serializers.SerializerMethodField()

    class Meta:
        model = FAQCategory
        fields = ["id", "name", "slug", "icon", "order", "faq_count", "created_at"]

    def get_faq_count(self, obj: FAQCategory) -> int:
        return obj.faqs.filter(is_published=True).count()


class FAQSerializer(serializers.ModelSerializer):
    """Serializer de FAQ."""

    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model = FAQ
        fields = ["id", "question", "answer", "category", "category_name", "order", "is_published", "created_at"]


class TicketMessageSerializer(serializers.ModelSerializer):
    """Serializer de mensagem de ticket."""

    user_name = serializers.CharField(source="user.full_name", read_only=True)
    user_avatar = serializers.CharField(source="user.avatar", read_only=True)

    class Meta:
        model = TicketMessage
        fields = [
            "id", "ticket", "user", "user_name", "user_avatar",
            "message", "attachment", "is_staff_reply", "created_at",
        ]
        read_only_fields = ["is_staff_reply", "created_at"]


class TicketMessageCreateSerializer(serializers.ModelSerializer):
    """Serializer para criar mensagem num ticket."""

    class Meta:
        model = TicketMessage
        fields = ["ticket", "message", "attachment"]

    def validate(self, attrs: dict) -> dict:
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            attrs["user"] = request.user
            ticket = attrs["ticket"]
            if ticket.user != request.user and not request.user.is_staff:
                raise serializers.ValidationError(_("Não tem permissão para responder a este ticket."))
            if request.user.is_staff:
                attrs["is_staff_reply"] = True
        return attrs


class SupportTicketSerializer(serializers.ModelSerializer):
    """Serializer de ticket de suporte."""

    user_name = serializers.CharField(source="user.full_name", read_only=True)
    assigned_to_name = serializers.CharField(source="assigned_to.full_name", read_only=True)
    messages = TicketMessageSerializer(many=True, read_only=True)
    message_count = serializers.SerializerMethodField()

    class Meta:
        model = SupportTicket
        fields = [
            "id", "user", "user_name", "subject", "message",
            "category", "priority", "status",
            "assigned_to", "assigned_to_name",
            "order", "course", "attachment",
            "messages", "message_count",
            "created_at", "updated_at", "closed_at",
        ]
        read_only_fields = ["status", "assigned_to", "closed_at", "created_at", "updated_at"]

    def get_message_count(self, obj: SupportTicket) -> int:
        return obj.messages.count()


class SupportTicketCreateSerializer(serializers.ModelSerializer):
    """Serializer para criar um ticket de suporte."""

    class Meta:
        model = SupportTicket
        fields = ["subject", "message", "category", "priority", "order", "course", "attachment"]

    def validate(self, attrs: dict) -> dict:
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            attrs["user"] = request.user
        return attrs


class ContactSerializer(serializers.ModelSerializer):
    """Serializer para formulário de contacto público."""

    class Meta:
        model = ContactMessage
        fields = ["name", "email", "phone", "subject", "message"]

    def validate_email(self, value: str) -> str:
        """Valida formato do email."""
        from django.core.validators import validate_email
        try:
            validate_email(value)
        except Exception:
            raise serializers.ValidationError(_("Email inválido."))
        return value
