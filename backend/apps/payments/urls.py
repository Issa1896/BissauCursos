from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

app_name = "payments"

router = DefaultRouter()
router.register("subscriptions", views.SubscriptionViewSet, basename="subscription")
router.register("coupons", views.CouponViewSet, basename="coupon")
router.register("transactions", views.TransactionViewSet, basename="transaction")

urlpatterns = [
    path("create-intent/", views.CreatePaymentIntentView.as_view(), name="create_intent"),
    path("methods/", views.PaymentMethodView.as_view(), name="payment_methods"),
]

urlpatterns += router.urls
