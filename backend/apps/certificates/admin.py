from django.contrib import admin
from django.utils.translation import gettext_lazy as _

from .models import Certificate, CertificateTemplate, CertificateVerificationLog


@admin.register(CertificateTemplate)
class CertificateTemplateAdmin(admin.ModelAdmin):
    list_display = [
        "name", "is_default", "is_active", "font_family", "primary_color",
        "show_student_name", "show_course_name", "created_by", "created_at",
    ]
    list_filter = ["is_default", "is_active", "created_at"]
    search_fields = ["name", "description"]
    list_editable = ["is_default", "is_active"]
    readonly_fields = ["created_at", "updated_at"]

    fieldsets = (
        (_("Informação Básica"), {
            "fields": ("name", "description", "layout_json"),
        }),
        (_("Design"), {
            "fields": (
                "background_image", "logo", "font_family",
                "primary_color", "secondary_color",
            ),
        }),
        (_("Elementos"), {
            "fields": (
                "show_student_name", "show_course_name", "show_date",
                "show_hours", "show_grade",
            ),
        }),
        (_("Publicação"), {
            "fields": ("is_default", "is_active", "created_by"),
        }),
        (_("Datas"), {
            "fields": ("created_at", "updated_at"),
            "classes": ("collapse",),
        }),
    )


@admin.register(Certificate)
class CertificateAdmin(admin.ModelAdmin):
    list_display = [
        "certificate_code", "student_name", "course_name",
        "issue_date", "is_verified", "is_revoked", "viewed_count",
    ]
    list_filter = [
        "is_verified", "is_revoked", "issue_date", "created_at",
    ]
    search_fields = [
        "certificate_code", "student_name", "course_name",
        "student__full_name", "student__email",
    ]
    date_hierarchy = "issue_date"
    readonly_fields = [
        "certificate_code", "verification_url", "viewed_count",
        "last_viewed_at", "created_at", "updated_at",
    ]

    fieldsets = (
        (_("Estudante e Curso"), {
            "fields": ("student", "course", "enrollment", "template"),
        }),
        (_("Informação do Certificado"), {
            "fields": (
                "certificate_code", "verification_url",
                "student_name", "course_name", "course_hours", "grade",
            ),
        }),
        (_("Datas"), {
            "fields": ("issue_date", "completion_date"),
        }),
        (_("Estado"), {
            "fields": ("is_verified", "is_revoked", "revoked_at", "revoke_reason"),
        }),
        (_("Ficheiro"), {
            "fields": ("pdf_file",),
        }),
        (_("Metadados"), {
            "fields": ("metadata", "viewed_count", "last_viewed_at"),
        }),
        (_("Datas do Sistema"), {
            "fields": ("created_at", "updated_at"),
            "classes": ("collapse",),
        }),
    )

    actions = [
        "revoke_certificates",
        "unrevoke_certificates",
        "mark_as_verified",
    ]

    def revoke_certificates(self, request, queryset):
        from django.utils import timezone
        updated = queryset.update(
            is_revoked=True,
            revoked_at=timezone.now(),
            revoke_reason="Revogado pelo administrador.",
        )
        self.message_user(request, _(f"{updated} certificado(s) revogado(s)."))

    revoke_certificates.short_description = _("Revogar certificados seleccionados")

    def unrevoke_certificates(self, request, queryset):
        updated = queryset.update(
            is_revoked=False,
            revoked_at=None,
            revoke_reason="",
        )
        self.message_user(request, _(f"{updated} certificado(s) restaurado(s)."))

    unrevoke_certificates.short_description = _("Restaurar certificados seleccionados")

    def mark_as_verified(self, request, queryset):
        updated = queryset.update(is_verified=True)
        self.message_user(request, _(f"{updated} certificado(s) marcado(s) como verificado(s)."))

    mark_as_verified.short_description = _("Marcar como verificados")


@admin.register(CertificateVerificationLog)
class CertificateVerificationLogAdmin(admin.ModelAdmin):
    list_display = [
        "certificate", "is_successful", "verified_by", "ip_address", "verification_date",
    ]
    list_filter = ["is_successful", "verification_date"]
    search_fields = [
        "certificate__certificate_code",
        "certificate__student_name",
        "ip_address",
    ]
    date_hierarchy = "verification_date"
    readonly_fields = ["certificate", "verified_by", "ip_address", "user_agent", "verification_date", "is_successful"]
