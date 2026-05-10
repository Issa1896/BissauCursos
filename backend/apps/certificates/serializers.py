from rest_framework import serializers
from django.utils.translation import gettext_lazy as _

from .models import Certificate, CertificateTemplate, CertificateVerificationLog


class CertificateTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = CertificateTemplate
        fields = [
            "id", "name", "description", "layout_json", "background_image", "logo",
            "font_family", "primary_color", "secondary_color",
            "show_student_name", "show_course_name", "show_date", "show_hours", "show_grade",
            "is_default", "is_active", "created_by", "created_at", "updated_at",
        ]
        read_only_fields = ["created_by", "created_at", "updated_at"]


class CertificateListSerializer(serializers.ModelSerializer):
    course_slug = serializers.CharField(source="course.slug", read_only=True)
    course_thumbnail = serializers.CharField(source="course.thumbnail", read_only=True)

    class Meta:
        model = Certificate
        fields = [
            "id", "certificate_code", "student_name", "course_name",
            "course_slug", "course_thumbnail", "issue_date",
            "is_verified", "is_revoked", "pdf_file", "viewed_count",
            "created_at",
        ]


class CertificateSerializer(serializers.ModelSerializer):
    student_name_display = serializers.CharField(source="student.full_name", read_only=True)
    course_slug = serializers.CharField(source="course.slug", read_only=True)
    template_name = serializers.CharField(source="template.name", read_only=True, allow_null=True)

    class Meta:
        model = Certificate
        fields = [
            "id", "student", "student_name_display", "student_name",
            "course", "course_slug", "course_name",
            "enrollment", "template", "template_name",
            "certificate_code", "verification_url",
            "course_hours", "grade", "issue_date", "completion_date",
            "is_verified", "is_revoked", "revoked_at", "revoke_reason",
            "pdf_file", "metadata", "viewed_count", "last_viewed_at",
            "created_at", "updated_at",
        ]
        read_only_fields = [
            "certificate_code", "verification_url", "is_verified",
            "is_revoked", "revoked_at", "revoke_reason",
            "viewed_count", "last_viewed_at", "created_at", "updated_at",
        ]


class CertificateVerificationSerializer(serializers.Serializer):
    code = serializers.CharField(max_length=12, required=True, label=_("Código do certificado"))

    def validate_code(self, value: str) -> str:
        return value.strip().upper()


class CertificateVerificationResponseSerializer(serializers.Serializer):
    is_valid = serializers.BooleanField()
    is_revoked = serializers.BooleanField()
    student_name = serializers.CharField(allow_null=True)
    course_name = serializers.CharField(allow_null=True)
    course_hours = serializers.IntegerField(allow_null=True)
    issue_date = serializers.DateField(allow_null=True)
    completion_date = serializers.DateField(allow_null=True)
    grade = serializers.DecimalField(max_digits=5, decimal_places=2, allow_null=True)
    certificate_code = serializers.CharField(allow_null=True)
    verification_url = serializers.CharField(allow_null=True)
    message = serializers.CharField()


class CertificateGenerationSerializer(serializers.Serializer):
    enrollment_id = serializers.IntegerField(required=True, label=_("ID da inscrição"))
    template_id = serializers.IntegerField(required=False, allow_null=True, label=_("ID do template"))
