import json
from decimal import Decimal

from django.conf import settings

import paypalrestsdk

paypalrestsdk.configure({
    "mode": settings.PAYPAL_MODE,
    "client_id": settings.PAYPAL_CLIENT_ID,
    "client_secret": settings.PAYPAL_CLIENT_SECRET,
})


def handle_create_payment(amount: Decimal, currency: str = "BRL", **kwargs) -> dict:
    payment = paypalrestsdk.Payment({
        "intent": "sale",
        "payer": {"payment_method": "paypal"},
        "transactions": [{
            "amount": {"total": str(amount), "currency": currency},
            "description": kwargs.get("description", ""),
        }],
        "redirect_urls": {
            "return_url": kwargs.get("return_url", ""),
            "cancel_url": kwargs.get("cancel_url", ""),
        },
    })
    if payment.create():
        approval_url = next(
            (link.href for link in payment.links if link.rel == "approval_url"), None
        )
        return {"success": True, "payment_id": payment.id, "approval_url": approval_url, "data": payment.to_dict()}
    return {"success": False, "error": payment.error, "code": getattr(payment, "code", None)}


def handle_webhook(payload: dict, headers: dict | None = None) -> dict:
    try:
        event_type = payload.get("event_type", "")
        resource = payload.get("resource", {})
        return {"success": True, "event_type": event_type, "data": resource}
    except Exception as e:
        return {"success": False, "error": str(e)}


def process_refund(payment_id: str, amount: Decimal | None = None, reason: str = "") -> dict:
    try:
        sale = paypalrestsdk.Sale.find(payment_id)
        refund_params = {"amount": {"total": str(amount), "currency": "BRL"}} if amount else {}
        refund = sale.refund(refund_params)
        if refund.success():
            return {"success": True, "refund_id": refund.id, "data": refund.to_dict()}
        return {"success": False, "error": refund.error}
    except Exception as e:
        return {"success": False, "error": str(e)}
