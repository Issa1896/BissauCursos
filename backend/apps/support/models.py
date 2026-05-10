from django.conf import settings
from django.db import models
from django.utils.text import slugify
from django.utils.translation import gettext_lazy as _

from ckeditor.fields import RichTextField


class FAQCategory(models.Model):
    """Categoria de FAQ."""

    name = models.CharField(max_length=255, verbose_name=_("Nome"))
    slug = models.SlugField(max_length=255, unique=True, verbose_name=_("Slug"))
    icon = models.CharField(max_length=50, blank=True, default="", verbose_name=_("Ícone"))
    order = models.PositiveIntegerField(default=0, verbose_name=_("Ordem"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))

    class Meta:
        verbose_name = _("Categoria de FAQ")
        verbose_name_plural = _("Categorias de FAQ")
        ordering = ["order", "name"]

    def __str__(self) -> str:
        return self.name

    def save(self, *args, **kwargs) -> None:
        if not self.slug:
            self.slug = slugify(self.name, allow_unicode=True)
        super().save(*args, **kwargs)


class FAQ(models.Model):
    """Pergunta frequente."""

    question = models.CharField(max_length=500, verbose_name=_("Pergunta"))
    answer = RichTextField(config_name="default", verbose_name=_("Resposta"))
    category = models.ForeignKey(
        FAQCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="faqs",
        verbose_name=_("Categoria"),
    )
    order = models.PositiveIntegerField(default=0, verbose_name=_("Ordem"))
    is_published = models.BooleanField(default=True, verbose_name=_("Publicado"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))

    class Meta:
        verbose_name = _("FAQ")
        verbose_name_plural = _("FAQs")
        ordering = ["order", "question"]

    def __str__(self) -> str:
        return self.question


class SupportTicket(models.Model):
    """Ticket de suporte do utilizador."""

    class Category(models.TextChoices):
        GENERAL = "general", _("Geral")
        TECHNICAL = "technical", _("Técnico")
        PAYMENT = "payment", _("Pagamento")
        COURSE = "course", _("Curso")
        CERTIFICATE = "certificate", _("Certificado")
        OTHER = "other", _("Outro")

    class Priority(models.TextChoices):
        LOW = "low", _("Baixa")
        MEDIUM = "medium", _("Média")
        HIGH = "high", _("Alta")
        URGENT = "urgent", _("Urgente")

    class Status(models.TextChoices):
        OPEN = "open", _("Aberto")
        PENDING = "pending", _("Pendente")
        ANSWERED = "answered", _("Respondido")
        CLOSED = "closed", _("Fechado")

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="support_tickets",
        verbose_name=_("Utilizador"),
    )
    subject = models.CharField(max_length=255, verbose_name=_("Assunto"))
    message = models.TextField(verbose_name=_("Mensagem"))
    category = models.CharField(
        max_length=20, choices=Category.choices, default=Category.GENERAL, verbose_name=_("Categoria")
    )
    priority = models.CharField(
        max_length=10, choices=Priority.choices, default=Priority.MEDIUM, verbose_name=_("Prioridade")
    )
    status = models.CharField(
        max_length=10, choices=Status.choices, default=Status.OPEN, verbose_name=_("Estado")
    )
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_tickets",
        verbose_name=_("Atribuído a"),
    )
    order = models.ForeignKey(
        "marketplace.Order",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="support_tickets",
        verbose_name=_("Encomenda"),
    )
    course = models.ForeignKey(
        "courses.Course",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="support_tickets",
        verbose_name=_("Curso"),
    )
    attachment = models.FileField(upload_to="support/tickets/", null=True, blank=True, verbose_name=_("Anexo"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Actualizado em"))
    closed_at = models.DateTimeField(null=True, blank=True, verbose_name=_("Fechado em"))

    class Meta:
        verbose_name = _("Ticket de Suporte")
        verbose_name_plural = _("Tickets de Suporte")
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "status"]),
            models.Index(fields=["status", "priority"]),
            models.Index(fields=["assigned_to", "status"]),
        ]

    def __str__(self) -> str:
        return f"[{self.get_status_display()}] {self.subject}"


class TicketMessage(models.Model):
    """Mensagem dentro de um ticket de suporte."""

    ticket = models.ForeignKey(
        SupportTicket, on_delete=models.CASCADE, related_name="messages", verbose_name=_("Ticket")
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="ticket_messages",
        verbose_name=_("Utilizador"),
    )
    message = models.TextField(verbose_name=_("Mensagem"))
    attachment = models.FileField(upload_to="support/messages/", null=True, blank=True, verbose_name=_("Anexo"))
    is_staff_reply = models.BooleanField(default=False, verbose_name=_("Resposta da equipa"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))

    class Meta:
        verbose_name = _("Mensagem do Ticket")
        verbose_name_plural = _("Mensagens dos Tickets")
        ordering = ["created_at"]

    def __str__(self) -> str:
        return f"Mensagem de {self.user.full_name} no ticket #{self.ticket.id}"


class ContactMessage(models.Model):
    """Mensagem de contacto do formulário público."""

    name = models.CharField(max_length=255, verbose_name=_("Nome"))
    email = models.EmailField(verbose_name=_("Email"))
    phone = models.CharField(max_length=20, blank=True, default="", verbose_name=_("Telefone"))
    subject = models.CharField(max_length=255, verbose_name=_("Assunto"))
    message = models.TextField(verbose_name=_("Mensagem"))
    is_read = models.BooleanField(default=False, verbose_name=_("Lida"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))

    class Meta:
        verbose_name = _("Mensagem de Contacto")
        verbose_name_plural = _("Mensagens de Contacto")
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.name} — {self.subject}"
