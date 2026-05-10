from celery import shared_task
from django.utils import timezone


@shared_task
def send_ticket_notification(ticket_id: int, message: str = "new") -> None:
    """
    Envia notificação sobre actualização de ticket.
    message: "new", "reply", "closed"
    """
    from .models import SupportTicket

    try:
        ticket = SupportTicket.objects.select_related("user", "assigned_to").get(id=ticket_id)
    except SupportTicket.DoesNotExist:
        return

    if message == "new":
        subject = f"Novo ticket: {ticket.subject}"
        recipients = [ticket.user.email]
    elif message == "reply":
        subject = f"Resposta ao ticket #{ticket.id}"
        recipients = [ticket.user.email]
        if ticket.assigned_to:
            recipients.append(ticket.assigned_to.email)
    elif message == "closed":
        subject = f"Ticket #{ticket.id} fechado"
        recipients = [ticket.user.email]
    else:
        return

    from django.core.mail import send_mail
    send_mail(
        subject=subject,
        message=f"Ticket: {ticket.subject}\n\n{ticket.message}",
        from_email=None,
        recipient_list=list(set(recipients)),
        fail_silently=True,
    )


@shared_task
def assign_ticket(ticket_id: int, user_id: int) -> None:
    """
    Atribui ticket a um membro da equipa.
    """
    from django.contrib.auth import get_user_model

    from .models import SupportTicket

    User = get_user_model()

    try:
        ticket = SupportTicket.objects.get(id=ticket_id)
        user = User.objects.get(id=user_id, is_staff=True)
    except (SupportTicket.DoesNotExist, User.DoesNotExist):
        return

    ticket.assigned_to = user
    ticket.status = SupportTicket.Status.PENDING
    ticket.save(update_fields=["assigned_to", "status"])


@shared_task
def auto_close_tickets(days: int = 7) -> int:
    """
    Fecha automaticamente tickets respondidos há mais de N dias sem resposta do utilizador.
    """
    from .models import SupportTicket, TicketMessage

    threshold = timezone.now() - timezone.timedelta(days=days)

    # Tickets respondidos cuja última mensagem é staff e sem resposta do user
    tickets = SupportTicket.objects.filter(
        status=SupportTicket.Status.ANSWERED,
        updated_at__lt=threshold,
    )

    closed_count = 0
    for ticket in tickets:
        last_message = ticket.messages.order_by("-created_at").first()
        if last_message and last_message.is_staff_reply:
            ticket.status = SupportTicket.Status.CLOSED
            ticket.closed_at = timezone.now()
            ticket.save(update_fields=["status", "closed_at"])
            closed_count += 1

    return closed_count
