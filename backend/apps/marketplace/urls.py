from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

app_name = "marketplace"

router = DefaultRouter()
router.register("orders", views.OrderViewSet, basename="order")
router.register("affiliate/commissions", views.AffiliateCommissionViewSet, basename="affiliate_commission")
router.register("affiliate/withdrawals", views.AffiliateWithdrawalViewSet, basename="affiliate_withdrawal")

urlpatterns = [
    path("checkout/", views.CheckoutView.as_view(), name="checkout"),
    path("affiliate/dashboard/", views.AffiliateDashboardView.as_view(), name="affiliate_dashboard"),
    path("products/upsells/<int:course_id>/", views.UpsellProductView.as_view(), name="upsell_products"),
]

urlpatterns += router.urls
