from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r"faqs", views.FAQViewSet, basename="faq")
router.register(r"faq-categories", views.FAQCategoryViewSet, basename="faq-category")
router.register(r"tickets", views.SupportTicketViewSet, basename="support-ticket")
router.register(r"messages", views.TicketMessageViewSet, basename="ticket-message")
router.register(r"contact", views.ContactView, basename="contact")
router.register(r"dashboard", views.SupportDashboardView, basename="support-dashboard")

app_name = "support"

urlpatterns = [
    path("", include(router.urls)),
]
