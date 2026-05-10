from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r"certificates", views.CertificateViewSet, basename="certificate")
router.register(r"templates", views.CertificateTemplateViewSet, basename="certificate-template")
router.register(r"verify", views.CertificateVerificationView, basename="certificate-verify")
router.register(r"generate", views.GenerateCertificateView, basename="certificate-generate")

app_name = "certificates"

urlpatterns = router.urls
