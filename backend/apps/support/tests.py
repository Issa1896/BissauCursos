from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from .models import ContactMessage, FAQ, FAQCategory, SupportTicket, TicketMessage

User = get_user_model()


class FAQTest(TestCase):
    """Testes de FAQ."""

    def setUp(self):
        self.client = APIClient()
        self.category = FAQCategory.objects.create(name="Geral", slug="geral")
        self.faq = FAQ.objects.create(
            question="O que é BissauCursos?",
            answer="Uma plataforma de ensino.",
            category=self.category,
        )

    def test_list_faqs(self):
        url = reverse("support:faq-list")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)


class SupportTicketTest(TestCase):
    """Testes de tickets de suporte."""

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="user@test.com", password="testpass123"
        )
        self.ticket = SupportTicket.objects.create(
            user=self.user,
            subject="Ajuda",
            message="Preciso de ajuda.",
        )

    def test_create_ticket_authenticated(self):
        self.client.force_authenticate(user=self.user)
        url = reverse("support:support-ticket-list")
        data = {"subject": "Problema", "message": "Descrição do problema"}
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(SupportTicket.objects.count(), 2)

    def test_close_ticket(self):
        self.client.force_authenticate(user=self.user)
        url = reverse("support:support-ticket-close", kwargs={"pk": self.ticket.pk})
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.ticket.refresh_from_db()
        self.assertEqual(self.ticket.status, SupportTicket.Status.CLOSED)


class ContactMessageTest(TestCase):
    """Testes do formulário de contacto."""

    def setUp(self):
        self.client = APIClient()

    def test_send_contact_message(self):
        url = reverse("support:contact-list")
        data = {
            "name": "João",
            "email": "joao@test.com",
            "subject": "Dúvida",
            "message": "Tenho uma dúvida sobre o curso.",
        }
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ContactMessage.objects.count(), 1)
