from decimal import Decimal

from django.conf import settings
from django.db import transaction as db_transaction
from django.db.models import Q, Sum
from django.utils.translation import gettext_lazy as _
from rest_framework import filters, permissions, status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    AffiliateCommission,
    AffiliatePayment,
    AffiliateWithdrawal,
    Order,
    Product,
)
from .serializers import (
    AffiliateCommissionSerializer,
    AffiliateDashboardSerializer,
    AffiliateWithdrawalSerializer,
    CheckoutSerializer,
    CreateOrderSerializer,
    OrderSerializer,
    ProductSerializer,
)
from .tasks import calculate_affiliate_commission


class CheckoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    throttle_scope = "payment"

    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        from apps.courses.models import Course
        from apps.payments.models import Coupon, Payment

        course = Course.objects.get(id=serializer.validated_data["course_id"], is_published=True)

        items = [{"course_id": course.id, "title": course.title, "price": float(course.effective_price)}]
        total = course.effective_price

        upsell_ids = serializer.validated_data.get("upsell_ids", [])
        order_bump_ids = serializer.validated_data.get("order_bump_ids", [])

        all_extra_ids = upsell_ids + order_bump_ids
        if all_extra_ids:
            extra_products = Product.objects.filter(
                id__in=all_extra_ids, course=course, is_active=True
            )
            for product in extra_products:
                items.append({
                    "product_id": product.id,
                    "title": product.title,
                    "price": float(product.effective_price),
                    "type": product.product_type,
                })
                total += product.effective_price

        discount = Decimal("0")
        coupon = None
        coupon_code = serializer.validated_data.get("coupon_code", "")
        if coupon_code:
            try:
                coupon = Coupon.objects.get(code__iexact=coupon_code)
                if coupon.is_valid() and coupon.can_user_use(request.user):
                    final_total = coupon.apply_discount(total)
                    discount = total - final_total
                    total = final_total
                else:
                    return Response(
                        {"error": _("Cupão inválido ou expirado.")},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
            except Coupon.DoesNotExist:
                return Response(
                    {"error": _("Cupão não encontrado.")},
                    status=status.HTTP_404_NOT_FOUND,
                )

        with db_transaction.atomic():
            order = Order.objects.create(
                user=request.user,
                items=items,
                total=total + discount,
                discount=discount,
                final_total=total,
                coupon=coupon,
                billing_address=serializer.validated_data.get("billing_address", {}),
            )

            from apps.payments.views import CreatePaymentIntentView
            payment = Payment.objects.create(
                user=request.user,
                course=course,
                amount=total,
                currency="BRL",
                payment_method=serializer.validated_data["payment_method"],
                payment_type=Payment.PaymentType.ONE_TIME,
                metadata={"order_id": order.id, "items": items},
                payment_id=f"temp_order_{order.id}_{__import__('time').time()}",
            )

            gateway_map = {"stripe": "stripe", "paypal": "paypal", "mercadopago": "mercadopago"}
            from apps.payments.gateways import mercadopago, paypal, stripe
            gateways = {"stripe": stripe, "paypal": paypal, "mercadopago": mercadopago}
            gateway = gateways[serializer.validated_data["payment_method"]]

            result = gateway.handle_create_payment(
                amount=total,
                currency="BRL",
                description=f"BissauCursos - Encomenda #{order.id}",
                metadata={"order_id": order.id, "user_id": request.user.id},
                return_url=serializer.validated_data.get("success_url", ""),
                cancel_url=serializer.validated_data.get("cancel_url", ""),
                payer_email=request.user.email,
            )

            if not result["success"]:
                payment.mark_failed(result.get("error", ""))
                order.status = Order.Status.CANCELLED
                order.save(update_fields=["status"])
                return Response(
                    {"error": _(f"Falha ao processar pagamento: {result.get('error', '')}")},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            payment.payment_id = result["payment_id"]
            payment.gateway_response = result.get("data", {})
            payment.save(update_fields=["payment_id", "gateway_response", "updated_at"])

            order.payment = payment
            order.save(update_fields=["payment"])

        calculate_affiliate_commission.delay(order.id)

        return Response({
            "order_id": order.id,
            "payment_id": payment.id,
            "gateway_payment_id": result["payment_id"],
            "final_total": float(total),
            "discount": float(discount),
        }, status=status.HTTP_201_CREATED)


class OrderViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["status"]
    ordering_fields = ["created_at", "final_total"]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user)


class AffiliateDashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if not request.user.is_affiliate:
            return Response(
                {"error": _("Apenas afiliados podem aceder ao dashboard.")},
                status=status.HTTP_403_FORBIDDEN,
            )

        commissions = AffiliateCommission.objects.filter(affiliate=request.user)
        withdrawals = AffiliateWithdrawal.objects.filter(affiliate=request.user)

        total_earnings = commissions.aggregate(total=Sum("commission_value"))["total"] or Decimal("0")
        pending = commissions.filter(status=AffiliateCommission.Status.PENDING).aggregate(
            total=Sum("commission_value")
        )["total"] or Decimal("0")
        approved = commissions.filter(status=AffiliateCommission.Status.APPROVED).aggregate(
            total=Sum("commission_value")
        )["total"] or Decimal("0")
        withdrawn = withdrawals.filter(status=AffiliateWithdrawal.Status.PAID).aggregate(
            total=Sum("amount")
        )["total"] or Decimal("0")

        data = {
            "total_earnings": total_earnings,
            "pending_commissions": pending,
            "approved_commissions": approved,
            "total_withdrawn": withdrawn,
            "available_balance": approved - withdrawn,
            "total_referrals": commissions.values("referred_user").distinct().count(),
            "recent_commissions": AffiliateCommissionSerializer(
                commissions.order_by("-created_at")[:10], many=True
            ).data,
        }
        return Response(AffiliateDashboardSerializer(data).data)


class AffiliateCommissionViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AffiliateCommissionSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["status"]
    ordering_fields = ["created_at", "commission_value"]

    def get_queryset(self):
        if not self.request.user.is_affiliate:
            return AffiliateCommission.objects.none()
        return AffiliateCommission.objects.filter(affiliate=self.request.user)


class AffiliateWithdrawalViewSet(viewsets.ModelViewSet):
    serializer_class = AffiliateWithdrawalSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["status"]
    ordering_fields = ["created_at", "amount"]

    def get_queryset(self):
        if not self.request.user.is_affiliate:
            return AffiliateWithdrawal.objects.none()
        return AffiliateWithdrawal.objects.filter(affiliate=self.request.user)

    def perform_create(self, serializer):
        if not self.request.user.is_affiliate:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied(_("Apenas afiliados podem solicitar levantamentos."))

        commissions = AffiliateCommission.objects.filter(
            affiliate=self.request.user,
            status=AffiliateCommission.Status.APPROVED,
        )
        available = commissions.aggregate(total=Sum("commission_value"))["total"] or Decimal("0")
        pending_withdrawals = AffiliateWithdrawal.objects.filter(
            affiliate=self.request.user,
            status__in=[AffiliateWithdrawal.Status.PENDING, AffiliateWithdrawal.Status.APPROVED],
        ).aggregate(total=Sum("amount"))["total"] or Decimal("0")

        available_balance = available - pending_withdrawals
        amount = serializer.validated_data["amount"]

        if amount > available_balance:
            from rest_framework.exceptions import ValidationError
            raise ValidationError(
                {"amount": _(f"Saldo disponível insuficiente. Disponível: {available_balance}")}
            )

        serializer.save(affiliate=self.request.user)


class UpsellProductView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, course_id):
        products = Product.objects.filter(
            course_id=course_id,
            is_active=True,
            product_type__in=[Product.ProductType.UPSELL, Product.ProductType.ORDER_BUMP],
        ).order_by("sort_order")
        return Response(ProductSerializer(products, many=True).data)
