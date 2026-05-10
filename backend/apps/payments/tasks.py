from decimal import Decimal

import stripe
from celery import shared_task
from django.conf import settings
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.utils import timezone
from django.utils.translation import gettext_lazy as _

from .models import Coupon, Payment


@shared_task(name="process_payment_webhook")
def process_payment_webhook(gateway: str, event_type: str, data: dict) -> None:
    try:
        if gateway == "stripe":
            _handle_stripe_webhook(event_type, data)
        elif gateway == "paypal":
            _handle_paypal_webhook(event_type, data)
        elif gateway == "mercadopago":
            _handle_mercadopago_webhook(event_type, data)
    except Exception as e:
        import logging
        logger = logging.getLogger(__name__)
        logger.error(f"Erro processando webhook {gateway}/{event_type}: {e}")


def _handle_stripe_webhook(event_type: str, data: dict) -> None:
    if event_type in ("payment_intent.succeeded", "checkout.session.completed"):
        payment_id = data.get("id")
        try:
            payment = Payment.objects.get(payment_id=payment_id)
            payment.mark_completed()
        except Payment.DoesNotExist:
            pass
    elif event_type == "payment_intent.payment_failed":
        payment_id = data.get("id")
        try:
            payment = Payment.objects.get(payment_id=payment_id)
            payment.mark_failed(data.get("last_payment_error", {}).get("message", ""))
        except Payment.DoesNotExist:
            pass


def _handle_paypal_webhook(event_type: str, data: dict) -> None:
    if event_type == "PAYMENT.CAPTURE.COMPLETED":
        payment_id = data.get("id", "")
        try:
            payment = Payment.objects.get(payment_id=payment_id)
            payment.mark_completed()
        except Payment.DoesNotExist:
            pass


def _handle_mercadopago_webhook(event_type: str, data: dict) -> None:
    if event_type == "payment.update":
        payment_id = str(data.get("id", ""))
        status = data.get("status")
        try:
            payment = Payment.objects.get(payment_id=payment_id)
            if status == "approved":
                payment.mark_completed()
            elif status in ("rejected", "cancelled"):
                payment.mark_failed(data.get("status_detail", ""))
        except Payment.DoesNotExist:
            pass


@shared_task(name="handle_failed_payment")
def handle_failed_payment(payment_id: int) -> None:
    try:
        payment = Payment.objects.get(id=payment_id, status=Payment.Status.FAILED)
    except Payment.DoesNotExist:
        return

    send_mail(
        subject=_("Pagamento falhou - BissauCursos"),
        message=render_to_string("emails/payment_failed.txt", {"payment": payment}),
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[payment.user.email],
        fail_silently=True,
    )


@shared_task(name="send_payment_receipt")
def send_payment_receipt(payment_id: int) -> None:
    try:
        payment = Payment.objects.get(id=payment_id, status=Payment.Status.COMPLETED)
    except Payment.DoesNotExist:
        return

    send_mail(
        subject=_("Recibo de pagamento - BissauCursos"),
        message=render_to_string("emails/payment_receipt.txt", {"payment": payment}),
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[payment.user.email],
        fail_silently=True,
    )


@shared_task(name="cleanup_expired_coupons")
def cleanup_expired_coupons() -> int:
    now = timezone.now()
    expired = Coupon.objects.filter(is_active=True, is_expired=False, valid_until__lt=now)
    count = expired.update(is_expired=True)
    return count


@shared_task(name="process_refund")
def process_refund(payment_id: int, amount: Decimal | None = None, reason: str = "") -> dict:
    try:
        payment = Payment.objects.get(id=payment_id)
    except Payment.DoesNotExist:
        return {"success": False, "error": "Pagamento não encontrado"}

    from .gateways import mercadopago, paypal, stripe

    gateways = {"stripe": stripe, "paypal": paypal, "mercadopago": mercadopago}
    handler = gateways.get(payment.payment_method)
    if not handler:
        return {"success": False, "error": f"Gateway {payment.payment_method} não suportado"}

    result = handler.process_refund(payment.payment_id, amount=amount, reason=reason)
    if result["success"]:
        payment.mark_refunded(reason=reason)
    return result
