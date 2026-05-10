import logging

from django.contrib.auth import get_user_model
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.translation import gettext_lazy as _
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from apps.courses.models import Enrollment

from .models import Certificate, CertificateTemplate, CertificateVerificationLog
from .serializers import (
    CertificateGenerationSerializer,
    CertificateListSerializer,
    CertificateSerializer,
    CertificateTemplateSerializer,
    CertificateVerificationResponseSerializer,
    CertificateVerificationSerializer,
)
from .tasks import generate_certificate_pdf

User = get_user_model()
logger = logging.getLogger(__name__)


class CertificateViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = CertificateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.action == "list":
            return CertificateListSerializer
        return CertificateSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Certificate.objects.select_related("student", "course", "template").all()
        return Certificate.objects.filter(student=user).select_related("student", "course", "template")

    @action(detail=True, methods=["get"])
    def download(self, request, pk=None):
        certificate = self.get_object()
        if not certificate.pdf_file:
            return Response(
                {"detail": _("PDF ainda não foi gerado.")},
                status=status.HTTP_404_NOT_FOUND,
            )
        certificate.record_view()
        return Response({"pdf_url": certificate.pdf_file.url})

    @action(detail=True, methods=["post"])
    def verify(self, request, pk=None):
        certificate = self.get_object()
        ip = request.META.get("REMOTE_ADDR", "")
        user_agent = request.META.get("HTTP_USER_AGENT", "")

        CertificateVerificationLog.objects.create(
            certificate=certificate,
            verified_by=request.user if request.user.is_authenticated else None,
            ip_address=ip,
            user_agent={"raw": user_agent},
            is_successful=not certificate.is_revoked,
        )

        if certificate.is_revoked:
            return Response(
                {"detail": _("Este certificado foi revogado."), "is_valid": False},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response({"detail": _("Certificado válido."), "is_valid": True})


class CertificateTemplateViewSet(viewsets.ModelViewSet):
    queryset = CertificateTemplate.objects.filter(is_active=True)
    serializer_class = CertificateTemplateSerializer
    permission_classes = [permissions.IsAdminUser]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class CertificateVerificationView(viewsets.ViewSet):
    throttle_classes = [AnonRateThrottle]
    permission_classes = [permissions.AllowAny]

    def create(self, request):
        serializer = CertificateVerificationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        code = serializer.validated_data["code"]
        try:
            certificate = Certificate.objects.get(certificate_code=code)
        except Certificate.DoesNotExist:
            CertificateVerificationLog.objects.create(
                certificate=None,
                ip_address=request.META.get("REMOTE_ADDR", ""),
                user_agent={"raw": request.META.get("HTTP_USER_AGENT", "")},
                is_successful=False,
            )
            return Response(
                CertificateVerificationResponseSerializer({
                    "is_valid": False,
                    "is_revoked": False,
                    "student_name": None,
                    "course_name": None,
                    "course_hours": None,
                    "issue_date": None,
                    "completion_date": None,
                    "grade": None,
                    "certificate_code": None,
                    "verification_url": None,
                    "message": _("Certificado não encontrado."),
                }).data,
                status=status.HTTP_404_NOT_FOUND,
            )

        ip = request.META.get("REMOTE_ADDR", "")
        user_agent = request.META.get("HTTP_USER_AGENT", "")
        CertificateVerificationLog.objects.create(
            certificate=certificate,
            verified_by=request.user if request.user.is_authenticated else None,
            ip_address=ip,
            user_agent={"raw": user_agent},
            is_successful=not certificate.is_revoked,
        )

        if certificate.is_revoked:
            return Response(
                CertificateVerificationResponseSerializer({
                    "is_valid": False,
                    "is_revoked": True,
                    "student_name": certificate.student_name,
                    "course_name": certificate.course_name,
                    "course_hours": certificate.course_hours,
                    "issue_date": certificate.issue_date,
                    "completion_date": certificate.completion_date,
                    "grade": certificate.grade,
                    "certificate_code": certificate.certificate_code,
                    "verification_url": certificate.verification_url,
                    "message": _("Este certificado foi revogado."),
                }).data,
                status=status.HTTP_400_BAD_REQUEST,
            )

        certificate.record_view()
        return Response(
            CertificateVerificationResponseSerializer({
                "is_valid": True,
                "is_revoked": False,
                "student_name": certificate.student_name,
                "course_name": certificate.course_name,
                "course_hours": certificate.course_hours,
                "issue_date": certificate.issue_date,
                "completion_date": certificate.completion_date,
                "grade": certificate.grade,
                "certificate_code": certificate.certificate_code,
                "verification_url": certificate.verification_url,
                "message": _("Certificado válido."),
            }).data,
        )


class GenerateCertificateView(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request):
        serializer = CertificateGenerationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        enrollment = get_object_or_404(
            Enrollment,
            id=serializer.validated_data["enrollment_id"],
            student=request.user,
            is_completed=True,
        )

        if Certificate.objects.filter(enrollment=enrollment).exists():
            return Response(
                {"detail": _("Certificado já foi gerado para esta inscrição.")},
                status=status.HTTP_409_CONFLICT,
            )

        template = None
        template_id = serializer.validated_data.get("template_id")
        if template_id:
            template = get_object_or_404(CertificateTemplate, id=template_id, is_active=True)
        if not template:
            template = CertificateTemplate.objects.filter(is_default=True, is_active=True).first()

        try:
            with transaction.atomic():
                certificate = Certificate.objects.create(
                    student=request.user,
                    course=enrollment.course,
                    enrollment=enrollment,
                    template=template,
                    student_name=request.user.full_name,
                    course_name=enrollment.course.title,
                    course_hours=enrollment.course.duration_hours,
                    issue_date=timezone.now().date(),
                    completion_date=enrollment.completed_at or timezone.now().date(),
                    metadata={
                        "enrollment_id": enrollment.id,
                        "course_id": enrollment.course.id,
                        "module_count": enrollment.course.total_modules,
                        "lesson_count": enrollment.course.total_lessons,
                    },
                )

                enrollment.certificate_generated = True
                enrollment.save(update_fields=["certificate_generated"])

            generate_certificate_pdf.delay(certificate.id)
            logger.info("Certificado %s iniciado para %s", certificate.certificate_code, request.user.email)

            return Response(
                CertificateSerializer(certificate).data,
                status=status.HTTP_201_CREATED,
            )
        except Exception as exc:
            logger.exception("Erro ao gerar certificado: %s", exc)
            return Response(
                {"detail": _("Erro ao gerar certificado.")},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
