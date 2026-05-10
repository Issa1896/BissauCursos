import uuid
from decimal import Decimal

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils.translation import gettext_lazy as _


VERIFICATION_BASE_URL = getattr(settings, "VERIFICATION_BASE_URL", "https://bissaucursos.com/verify")


class CertificateTemplate(models.Model):
    name = models.CharField(max_length=255, verbose_name=_("Nome"))
    description = models.TextField(blank=True, default="", verbose_name=_("Descrição"))
    layout_json = models.JSONField(
        default=dict, blank=True, verbose_name=_("Layout JSON"),
        help_text=_("Posições, cores e fontes do template"),
    )
    background_image = models.ImageField(upload_to="certificates/templates/", blank=True, null=True, verbose_name=_("Imagem de fundo"))
    logo = models.ImageField(upload_to="certificates/logos/", blank=True, null=True, verbose_name=_("Logotipo"))
    font_family = models.CharField(max_length=100, default="Arial", verbose_name=_("Família de fonte"))
    primary_color = models.CharField(max_length=7, default="#006b3e", verbose_name=_("Cor primária"))
    secondary_color = models.CharField(max_length=7, default="#fcd116", verbose_name=_("Cor secundária"))
    show_student_name = models.BooleanField(default=True, verbose_name=_("Mostrar nome do estudante"))
    show_course_name = models.BooleanField(default=True, verbose_name=_("Mostrar nome do curso"))
    show_date = models.BooleanField(default=True, verbose_name=_("Mostrar data"))
    show_hours = models.BooleanField(default=True, verbose_name=_("Mostrar horas"))
    show_grade = models.BooleanField(default=False, verbose_name=_("Mostrar nota"))
    is_default = models.BooleanField(default=False, verbose_name=_("Template padrão"))
    is_active = models.BooleanField(default=True, verbose_name=_("Activo"))
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="certificate_templates",
        verbose_name=_("Criado por"),
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Actualizado em"))

    class Meta:
        verbose_name = _("Template de Certificado")
        verbose_name_plural = _("Templates de Certificados")
        ordering = ["-is_default", "name"]

    def __str__(self) -> str:
        return self.name

    def save(self, *args, **kwargs) -> None:
        if self.is_default:
            CertificateTemplate.objects.filter(is_default=True).exclude(pk=self.pk).update(is_default=False)
        super().save(*args, **kwargs)


class Certificate(models.Model):
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="certificates",
        verbose_name=_("Estudante"),
    )
    course = models.ForeignKey(
        "courses.Course",
        on_delete=models.CASCADE,
        related_name="certificates",
        verbose_name=_("Curso"),
    )
    enrollment = models.ForeignKey(
        "courses.Enrollment",
        on_delete=models.CASCADE,
        related_name="certificates",
        verbose_name=_("Inscrição"),
    )
    template = models.ForeignKey(
        CertificateTemplate,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="certificates",
        verbose_name=_("Template"),
    )
    certificate_code = models.CharField(
        max_length=12, unique=True, verbose_name=_("Código do certificado"),
    )
    verification_url = models.CharField(max_length=500, verbose_name=_("URL de verificação"))
    student_name = models.CharField(max_length=255, verbose_name=_("Nome do estudante"))
    course_name = models.CharField(max_length=255, verbose_name=_("Nome do curso"))
    course_hours = models.PositiveIntegerField(default=0, verbose_name=_("Carga horária"))
    grade = models.DecimalField(
        max_digits=5, decimal_places=2, null=True, blank=True, verbose_name=_("Nota"),
        validators=[MinValueValidator(Decimal("0.00")), MaxValueValidator(Decimal("100.00"))],
    )
    issue_date = models.DateField(verbose_name=_("Data de emissão"))
    completion_date = models.DateField(verbose_name=_("Data de conclusão"))
    is_verified = models.BooleanField(default=False, verbose_name=_("Verificado"))
    is_revoked = models.BooleanField(default=False, verbose_name=_("Revogado"))
    revoked_at = models.DateTimeField(null=True, blank=True, verbose_name=_("Revogado em"))
    revoke_reason = models.TextField(blank=True, default="", verbose_name=_("Motivo da revogação"))
    pdf_file = models.FileField(
        upload_to="certificates/", blank=True, null=True, verbose_name=_("Ficheiro PDF"),
    )
    metadata = models.JSONField(default=dict, blank=True, verbose_name=_("Metadados"))
    viewed_count = models.PositiveIntegerField(default=0, verbose_name=_("Visualizações"))
    last_viewed_at = models.DateTimeField(null=True, blank=True, verbose_name=_("Última visualização"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Actualizado em"))

    class Meta:
        verbose_name = _("Certificado")
        verbose_name_plural = _("Certificados")
        ordering = ["-issue_date"]
        indexes = [
            models.Index(fields=["certificate_code"]),
            models.Index(fields=["student", "-issue_date"]),
            models.Index(fields=["course", "-issue_date"]),
            models.Index(fields=["is_revoked", "is_verified"]),
        ]

    def __str__(self) -> str:
        return f"{self.student_name} — {self.course_name} ({self.certificate_code})"

    def save(self, *args, **kwargs) -> None:
        if not self.certificate_code:
            self.certificate_code = self._generate_code()
        if not self.verification_url:
            self.verification_url = f"{VERIFICATION_BASE_URL}/{self.certificate_code}"
        super().save(*args, **kwargs)

    def _generate_code(self) -> str:
        return uuid.uuid4().hex[:12].upper()

    def record_view(self) -> None:
        from django.utils import timezone
        self.viewed_count += 1
        self.last_viewed_at = timezone.now()
        self.save(update_fields=["viewed_count", "last_viewed_at"])

    def revoke(self, reason: str = "") -> None:
        from django.utils import timezone
        self.is_revoked = True
        self.revoked_at = timezone.now()
        self.revoke_reason = reason
        self.save(update_fields=["is_revoked", "revoked_at", "revoke_reason"])


class CertificateVerificationLog(models.Model):
    certificate = models.ForeignKey(
        Certificate,
        on_delete=models.CASCADE,
        related_name="verification_logs",
        verbose_name=_("Certificado"),
    )
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="certificate_verifications",
        verbose_name=_("Verificado por"),
    )
    ip_address = models.GenericIPAddressField(blank=True, null=True, verbose_name=_("Endereço IP"))
    user_agent = models.JSONField(default=dict, blank=True, verbose_name=_("User-Agent"))
    verification_date = models.DateTimeField(auto_now_add=True, verbose_name=_("Data de verificação"))
    is_successful = models.BooleanField(default=True, verbose_name=_("Bem-sucedido"))

    class Meta:
        verbose_name = _("Registo de Verificação")
        verbose_name_plural = _("Registos de Verificação")
        ordering = ["-verification_date"]
        indexes = [
            models.Index(fields=["certificate", "-verification_date"]),
            models.Index(fields=["verification_date"]),
        ]

    def __str__(self) -> str:
        status = "✓" if self.is_successful else "✗"
        return f"{status} {self.certificate.certificate_code} — {self.verification_date}"
