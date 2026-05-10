from decimal import Decimal

from django.conf import settings

import stripe

stripe.api_key = settings.STRIPE_SECRET_KEY


def handle_create_payment(amount: Decimal, currency: str = "BRL", **kwargs) -> dict:
    try:
        intent = stripe.PaymentIntent.create(
            amount=int(amount * 100),
            currency=currency.lower(),
            metadata=kwargs.get("metadata", {}),
            description=kwargs.get("description", ""),
            customer=kwargs.get("customer_id"),
            payment_method=kwargs.get("payment_method_id"),
            off_session=kwargs.get("off_session", False),
            confirm=kwargs.get("confirm", False),
        )
        return {"success": True, "payment_id": intent.id, "client_secret": intent.client_secret, "data": intent}
    except stripe.error.StripeError as e:
        return {"success": False, "error": str(e), "code": e.code}


def handle_webhook(payload: dict, sig_header: str | None = None) -> dict:
    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.STRIPE_WEBHOOK_SECRET,
        )
        return {"success": True, "event_type": event.type, "data": event.data.object}
    except (ValueError, stripe.error.SignatureVerificationError) as e:
        return {"success": False, "error": str(e)}


def process_refund(payment_id: str, amount: Decimal | None = None, reason: str = "") -> dict:
    try:
        refund_params = {"payment_intent": payment_id}
        if amount:
            refund_params["amount"] = int(amount * 100)
        if reason:
            refund_params["reason"] = reason
        refund = stripe.Refund.create(**refund_params)
        return {"success": True, "refund_id": refund.id, "data": refund}
    except stripe.error.StripeError as e:
        return {"success": False, "error": str(e), "code": e.code}


def create_subscription(customer_id: str, price_id: str, **kwargs) -> dict:
    try:
        subscription = stripe.Subscription.create(
            customer=customer_id,
            items=[{"price": price_id}],
            metadata=kwargs.get("metadata", {}),
            trial_period_days=kwargs.get("trial_days", 0),
            payment_behavior="default_incomplete",
            expand=["latest_invoice.payment_intent"],
        )
        return {
            "success": True,
            "subscription_id": subscription.id,
            "client_secret": subscription.latest_invoice.payment_intent.client_secret,
            "data": subscription,
        }
    except stripe.error.StripeError as e:
        return {"success": False, "error": str(e), "code": e.code}
