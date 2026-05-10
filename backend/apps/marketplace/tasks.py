from decimal import Decimal

from celery import shared_task
from django.conf import settings
from django.core.mail import send_mail
from django.db.models import Sum
from django.template.loader import render_to_string
from django.utils import timezone
from django.utils.translation import gettext_lazy as _

from .models import AffiliateCommission, AffiliatePayment, AffiliateWithdrawal, Order


@shared_task(name="calculate_affiliate_commission")
def calculate_affiliate_commission(order_id: int) -> None:
    try:
        order = Order.objects.select_related("user__referred_by", "payment").get(id=order_id)
    except Order.DoesNotExist:
        return

    if order.status != Order.Status.COMPLETED:
        return

    affiliate = order.user.referred_by
    if not affiliate or not affiliate.is_affiliate:
        return

    from apps.courses.models import Course

    commission_rate = Decimal("0.10")
    total_commission = Decimal("0")

    for item in order.items:
        course_id = item.get("course_id")
        if course_id:
            try:
                course = Course.objects.get(id=course_id)
                commission_value = Decimal(str(item["price"])) * commission_rate
                total_commission += commission_value
                AffiliateCommission.objects.create(
                    affiliate=affiliate,
                    referred_user=order.user,
                    order=order,
                    course=course,
                    commission_value=commission_value,
                    commission_rate=commission_rate,
                    status=AffiliateCommission.Status.PENDING,
                )
            except Course.DoesNotExist:
                continue


@shared_task(name="process_affiliate_withdrawal")
def process_affiliate_withdrawal(withdrawal_id: int) -> dict:
    try:
        withdrawal = AffiliateWithdrawal.objects.select_related("affiliate").get(id=withdrawal_id)
    except AffiliateWithdrawal.DoesNotExist:
        return {"success": False, "error": "Levantamento não encontrado"}

    if withdrawal.status != AffiliateWithdrawal.Status.APPROVED:
        return {"success": False, "error": "Levantamento não está aprovado"}

    commissions = AffiliateCommission.objects.filter(
        affiliate=withdrawal.affiliate,
        status=AffiliateCommission.Status.APPROVED,
    )
    total = commissions.aggregate(total=Sum("commission_value"))["total"] or Decimal("0")
    if total < withdrawal.amount:
        return {"success": False, "error": "Saldo insuficiente"}

    paid_so_far = Decimal("0")
    for commission in commissions.order_by("created_at"):
        if paid_so_far >= withdrawal.amount:
            break
        remaining = withdrawal.amount - paid_so_far
        to_pay = min(commission.commission_value, remaining)
        commission.status = AffiliateCommission.Status.PAID
        commission.paid_at = timezone.now()
        commission.save(update_fields=["status", "paid_at"])
        paid_so_far += to_pay

    withdrawal.status = AffiliateWithdrawal.Status.PAID
    withdrawal.processed_at = timezone.now()
    withdrawal.save(update_fields=["status", "processed_at"])
    return {"success": True}


@shared_task(name="send_affiliate_report")
def send_affiliate_report(affiliate_id: int) -> None:
    from django.contrib.auth import get_user_model
    User = get_user_model()

    try:
        affiliate = User.objects.get(id=affiliate_id, is_affiliate=True)
    except User.DoesNotExist:
        return

    commissions = AffiliateCommission.objects.filter(affiliate=affiliate, status=AffiliateCommission.Status.PENDING)
    total_pending = commissions.aggregate(total=Sum("commission_value"))["total"] or Decimal("0")

    send_mail(
        subject=_("Relatório de afiliado - BissauCursos"),
        message=render_to_string("emails/affiliate_report.txt", {
            "affiliate": affiliate,
            "pending_commissions": commissions.count(),
            "total_pending": total_pending,
        }),
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[affiliate.email],
        fail_silently=True,
    )


@shared_task(name="check_order_completion")
def check_order_completion(order_id: int) -> None:
    try:
        order = Order.objects.get(id=order_id)
    except Order.DoesNotExist:
        return

    if order.status == Order.Status.COMPLETED:
        return

    payment = order.payment
    if payment and payment.status == "completed":
        order.status = Order.Status.COMPLETED
        order.save(update_fields=["status"])
        calculate_affiliate_commission.delay(order.id)

        from apps.courses.models import Enrollment
        for item in order.items:
            course_id = item.get("course_id")
            if course_id:
                Enrollment.objects.get_or_create(
                    student=order.user,
                    course_id=course_id,
                )


@shared_task(name="process_order_bump")
def process_order_bump(order_id: int) -> None:
    try:
        order = Order.objects.get(id=order_id)
    except Order.DoesNotExist:
        return

    bump_items = [item for item in order.items if item.get("type") == "order_bump"]
    if not bump_items:
        return

    from apps.payments.models import Payment
    bump_total = sum(Decimal(str(item["price"])) for item in bump_items)

    if order.payment and order.payment.status == "completed":
        for item in bump_items:
            product_id = item.get("product_id")
            if product_id:
                from .models import Product
                try:
                    product = Product.objects.get(id=product_id)
                    from apps.courses.models import Enrollment
                    Enrollment.objects.get_or_create(
                        student=order.user,
                        course=product.course,
                    )
                except Product.DoesNotExist:
                    continue
