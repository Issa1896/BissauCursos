from decimal import Decimal

from django.conf import settings
from django.db import transaction as db_transaction
from django.utils.translation import gettext_lazy as _
from rest_framework import filters, permissions, status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView

try:
    from .gateways import mercadopago, paypal, stripe
except ImportError:
    mercadopago = paypal = stripe = None
from .models import Coupon, Payment, Subscription, Transaction
from .serializers import (
    CouponSerializer,
    CouponValidateSerializer,
    PaymentIntentSerializer,
    PaymentSerializer,
    SubscriptionCreateSerializer,
    SubscriptionSerializer,
    TransactionSerializer,
    WebhookSerializer,
)
from .tasks import process_payment_webhook


GATEWAY_HANDLERS = {
    "stripe": stripe,
    "paypal": paypal,
    "mercadopago": mercadopago,
}


class CreatePaymentIntentView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    throttle_scope = "payment"

    def post(self, request):
        serializer = PaymentIntentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        gateway = GATEWAY_HANDLERS.get(serializer.validated_data["payment_method"])
        if not gateway:
            return Response({"error": _("Método de pagamento inválido.")}, status=status.HTTP_400_BAD_REQUEST)

        amount = serializer.validated_data["amount"]
        currency = serializer.validated_data["currency"]

        with db_transaction.atomic():
            payment = Payment.objects.create(
                user=request.user,
                amount=amount,
                currency=currency,
                payment_method=serializer.validated_data["payment_method"],
                payment_type=serializer.validated_data["payment_type"],
                metadata=serializer.validated_data.get("metadata", {}),
                payment_id=f"temp_{request.user.id}_{__import__('time').time()}",
            )

            result = gateway.handle_create_payment(
                amount=amount,
                currency=currency,
                description=f"BissauCursos - Pagamento #{payment.id}",
                metadata={"payment_id": payment.id, "user_id": request.user.id},
                return_url=serializer.validated_data.get("success_url", ""),
                cancel_url=serializer.validated_data.get("cancel_url", ""),
                payer_email=request.user.email,
            )

            if not result["success"]:
                payment.mark_failed(result.get("error", ""))
                return Response(
                    {"error": _(f"Falha ao criar pagamento: {result.get('error', '')}")},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            payment.payment_id = result["payment_id"]
            payment.gateway_response = result.get("data", {})
            payment.save(update_fields=["payment_id", "gateway_response", "updated_at"])

        return Response(
            {"payment_id": payment.id, "gateway_payment_id": result["payment_id"], **result.get("extra", {})},
            status=status.HTTP_201_CREATED,
        )


class PaymentWebhookView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = WebhookSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        gateway = GATEWAY_HANDLERS.get(serializer.validated_data["gateway"])
        if not gateway:
            return Response({"error": _("Gateway inválido.")}, status=status.HTTP_400_BAD_REQUEST)

        result = gateway.handle_webhook(
            serializer.validated_data["payload"],
            sig_header=serializer.validated_data.get("sig_header"),
            headers=serializer.validated_data.get("headers"),
        )

        if not result["success"]:
            return Response({"error": result["error"]}, status=status.HTTP_400_BAD_REQUEST)

        process_payment_webhook.delay(
            gateway=serializer.validated_data["gateway"],
            event_type=result["event_type"],
            data=result["data"],
        )

        return Response({"status": "received"}, status=status.HTTP_200_OK)


class SubscriptionViewSet(viewsets.ModelViewSet):
    serializer_class = SubscriptionSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter]
    search_fields = ["plan_type", "status"]

    def get_queryset(self):
        return Subscription.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        subscription = self.get_object()
        if subscription.status in (Subscription.Status.CANCELLED, Subscription.Status.EXPIRED):
            return Response(
                {"error": _("Assinatura já está cancelada ou expirada.")},
                status=status.HTTP_400_BAD_REQUEST,
            )
        subscription.cancel()
        return Response(SubscriptionSerializer(subscription).data)


class CouponViewSet(viewsets.ModelViewSet):
    queryset = Coupon.objects.all()
    serializer_class = CouponSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["code", "description"]
    ordering_fields = ["created_at", "valid_from", "valid_until"]

    def get_permissions(self):
        if self.action in ("validate",):
            return [permissions.IsAuthenticated()]
        return [permissions.IsAdminUser()]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=False, methods=["post"])
    def validate(self, request):
        serializer = CouponValidateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            coupon = Coupon.objects.get(code__iexact=serializer.validated_data["code"])
        except Coupon.DoesNotExist:
            return Response({"valid": False, "error": _("Cupão inválido.")}, status=status.HTTP_404_NOT_FOUND)

        if not coupon.is_valid():
            return Response({"valid": False, "error": _("Cupão expirado.")}, status=status.HTTP_400_BAD_REQUEST)

        if not coupon.can_user_use(request.user):
            return Response(
                {"valid": False, "error": _("Limite de usos deste cupão excedido.")},
                status=status.HTTP_400_BAD_REQUEST,
            )

        course_id = serializer.validated_data.get("course_id")
        if course_id and coupon.applicable_courses.exists():
            if not coupon.applicable_courses.filter(id=course_id).exists():
                return Response(
                    {"valid": False, "error": _("Cupão não aplicável a este curso.")},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        amount = serializer.validated_data.get("amount")
        if amount and coupon.min_order_value and Decimal(str(amount)) < coupon.min_order_value:
            return Response(
                {"valid": False, "error": _(f"Valor mínimo do pedido: {coupon.min_order_value}.")},
                status=status.HTTP_400_BAD_REQUEST,
            )

        final_amount = coupon.apply_discount(Decimal(str(amount))) if amount else None
        return Response({
            "valid": True,
            "coupon": CouponSerializer(coupon).data,
            "final_amount": final_amount,
        })


class TransactionViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = TransactionSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["description", "transaction_type"]
    ordering_fields = ["created_at", "amount"]

    def get_queryset(self):
        return Transaction.objects.filter(user=self.request.user)


class PaymentMethodView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        methods = []
        if settings.STRIPE_PUBLIC_KEY:
            methods.append({
                "key": "stripe",
                "name": "Stripe",
                "public_key": settings.STRIPE_PUBLIC_KEY,
            })
        if settings.PAYPAL_CLIENT_ID:
            methods.append({
                "key": "paypal",
                "name": "PayPal",
                "client_id": settings.PAYPAL_CLIENT_ID,
            })
        if settings.MERCADOPAGO_PUBLIC_KEY:
            methods.append({
                "key": "mercadopago",
                "name": "MercadoPago",
                "public_key": settings.MERCADOPAGO_PUBLIC_KEY,
            })
        return Response(methods)
