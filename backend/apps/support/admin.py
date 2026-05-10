from django.contrib import admin
from django.utils.translation import gettext_lazy as _

from .models import ContactMessage, FAQ, FAQCategory, SupportTicket, TicketMessage


@admin.register(FAQCategory)
class FAQCategoryAdmin(admin.ModelAdmin):
    """Admin de categorias de FAQ."""

    list_display = ["name", "slug", "icon", "order", "faq_count"]
    search_fields = ["name", "slug"]
    prepopulated_fields = {"slug": ("name",)}
    list_editable = ["order", "icon"]

    def faq_count(self, obj: FAQCategory) -> int:
        return obj.faqs.count()

    faq_count.short_description = _("FAQs")


@admin.register(FAQ)
class FAQAdmin(admin.ModelAdmin):
    """Admin de FAQs."""

    list_display = ["question", "category", "order", "is_published"]
    list_filter = ["is_published", "category"]
    search_fields = ["question", "answer"]
    list_editable = ["order", "is_published"]


class TicketMessageInline(admin.TabularInline):
    """Inline de mensagens no admin do ticket."""

    model = TicketMessage
    extra = 0
    fields = ["user", "message", "is_staff_reply", "created_at"]
    readonly_fields = ["user", "message", "created_at"]


@admin.register(SupportTicket)
class SupportTicketAdmin(admin.ModelAdmin):
    """Admin de tickets de suporte."""

    list_display = [
        "id", "user", "subject", "category", "priority",
        "status", "assigned_to", "created_at",
    ]
    list_filter = ["status", "priority", "category", "created_at"]
    search_fields = ["subject", "message", "user__full_name", "user__email"]
    list_editable = ["status", "priority", "assigned_to"]
    date_hierarchy = "created_at"
    inlines = [TicketMessageInline]
    readonly_fields = ["created_at", "updated_at", "closed_at"]
    ordering = ["-created_at"]

    fieldsets = (
        (
            _("Informação do Ticket"),
            {
                "fields": (
                    "user", "subject", "message", "category",
                    "priority", "status",
                )
            },
        ),
        (
            _("Atribuição"),
            {"fields": ("assigned_to",)},
        ),
        (
            _("Referências"),
            {"fields": ("order", "course")},
        ),
        (
            _("Anexos e Datas"),
            {
                "fields": ("attachment", "created_at", "updated_at", "closed_at"),
                "classes": ("collapse",),
            },
        ),
    )

    actions = [
        "mark_answered", "mark_closed",
        "assign_to_me",
    ]

    def mark_answered(self, request, queryset):
        updated = queryset.update(status=SupportTicket.Status.ANSWERED)
        self.message_user(request, _(f"{updated} ticket(s) marcado(s) como respondido(s)."))

    mark_answered.short_description = _("Marcar como respondido")

    def mark_closed(self, request, queryset):
        from django.utils import timezone
        updated = queryset.update(status=SupportTicket.Status.CLOSED, closed_at=timezone.now())
        self.message_user(request, _(f"{updated} ticket(s) fechado(s)."))

    mark_closed.short_description = _("Fechar tickets seleccionados")

    def assign_to_me(self, request, queryset):
        updated = queryset.update(assigned_to=request.user, status=SupportTicket.Status.PENDING)
        self.message_user(request, _(f"{updated} ticket(s) atribuído(s) a si."))

    assign_to_me.short_description = _("Atribuir a mim")


@admin.register(TicketMessage)
class TicketMessageAdmin(admin.ModelAdmin):
    """Admin de mensagens de tickets."""

    list_display = ["ticket", "user", "is_staff_reply", "created_at", "truncated_message"]
    list_filter = ["is_staff_reply", "created_at"]
    search_fields = ["message", "user__full_name", "ticket__subject"]
    date_hierarchy = "created_at"

    def truncated_message(self, obj: TicketMessage) -> str:
        return obj.message[:75] + "..." if len(obj.message) > 75 else obj.message

    truncated_message.short_description = _("Mensagem")


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    """Admin de mensagens de contacto."""

    list_display = ["name", "email", "subject", "is_read", "created_at"]
    list_filter = ["is_read", "created_at"]
    search_fields = ["name", "email", "subject", "message"]
    list_editable = ["is_read"]
    date_hierarchy = "created_at"
    readonly_fields = ["name", "email", "phone", "subject", "message", "created_at"]
