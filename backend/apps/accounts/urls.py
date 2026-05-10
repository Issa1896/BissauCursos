from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView, TokenVerifyView

from . import views

app_name = "accounts"

urlpatterns = [
    # Autenticação
    path("register/", views.RegisterView.as_view(), name="register"),
    path("login/", views.LoginView.as_view(), name="login"),
    path("logout/", views.LogoutView.as_view(), name="logout"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("token/verify/", TokenVerifyView.as_view(), name="token_verify"),
    # Perfil
    path("profile/", views.UserProfileView.as_view(), name="profile"),
    path("me/", views.UserProfileView.as_view(), name="auth_me"),
    # Password
    path("password/change/", views.PasswordChangeView.as_view(), name="password_change"),
    path("password/reset/", views.PasswordResetView.as_view(), name="password_reset"),
    path(
        "password/reset/confirm/",
        views.PasswordResetConfirmView.as_view(),
        name="password_reset_confirm",
    ),
    # Social Auth
    path("social/", views.SocialAuthView.as_view(), name="social_auth"),
    # Email
    path("verify-email/", views.VerifyEmailView.as_view(), name="verify_email"),
    # 2FA
    path("2fa/setup/", views.TwoFactorSetupView.as_view(), name="two_factor_setup"),
    path("2fa/verify/", views.TwoFactorVerifyView.as_view(), name="two_factor_verify"),
    # Conta
    path("delete-account/", views.DeleteAccountView.as_view(), name="delete_account"),
]
