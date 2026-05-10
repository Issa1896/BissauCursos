from decimal import Decimal

from django.conf import settings

import mercadopago

sdk = mercadopago.SDK(settings.MERCADOPAGO_ACCESS_TOKEN)


def handle_create_payment(amount: Decimal, currency: str = "BRL", **kwargs) -> dict:
    try:
        payment_data = {
            "transaction_amount": float(amount),
            "description": kwargs.get("description", ""),
            "payment_method_id": kwargs.get("payment_method_id", "pix"),
            "payer": {
                "email": kwargs.get("payer_email", ""),
                "identification": kwargs.get("payer_identification", {}),
            },
            "metadata": kwargs.get("metadata", {}),
        }
        if kwargs.get("token"):
            payment_data["token"] = kwargs["token"]
        if kwargs.get("installments"):
            payment_data["installments"] = kwargs["installments"]

        result = sdk.payment().create(payment_data)
        if result["status"] in (200, 201):
            response = result["response"]
            return {
                "success": True,
                "payment_id": str(response["id"]),
                "status": response["status"],
                "data": response,
            }
        return {"success": False, "error": result.get("response", {}), "code": result["status"]}
    except Exception as e:
        return {"success": False, "error": str(e)}


def handle_webhook(payload: dict, headers: dict | None = None) -> dict:
    try:
        data = payload.get("data", {})
        payment_id = data.get("id")
        if payment_id:
            result = sdk.payment().get(payment_id)
            if result["status"] == 200:
                response = result["response"]
                return {"success": True, "event_type": "payment.update", "data": response}
        return {"success": False, "error": "Payment not found"}
    except Exception as e:
        return {"success": False, "error": str(e)}


def process_refund(payment_id: str, amount: Decimal | None = None, reason: str = "") -> dict:
    try:
        refund_data = {}
        if amount:
            refund_data["amount"] = float(amount)
        result = sdk.refund().create(payment_id, refund_data)
        if result["status"] in (200, 201):
            return {"success": True, "refund_id": str(result["response"]["id"]), "data": result["response"]}
        return {"success": False, "error": result.get("response", {}), "code": result["status"]}
    except Exception as e:
        return {"success": False, "error": str(e)}
