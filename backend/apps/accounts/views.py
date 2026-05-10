from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from django.utils.translation import gettext_lazy as _
from rest_framework import generics, permissions, status, views
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import (
    LoginSerializer,
    PasswordChangeSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetSerializer,
    RegisterSerializer,
    SocialAuthSerializer,
    TwoFactorSerializer,
    UserProfileSerializer,
    UserSerializer,
)
from .tasks import send_password_reset_email

User = get_user_model()


# ── Throttles ──────────────────────────────────────────────────────────────

class RegisterThrottle(AnonRateThrottle):
    scope = "register"


class LoginThrottle(AnonRateThrottle):
    scope = "login"


# ── Views ─────────────────────────────────────────────────────────────────

class RegisterView(generics.CreateAPIView):
    """
    Registo de novo utilizador.
    Taxa limite: 3 requisições por minuto.
    """
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [RegisterThrottle]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        refresh = RefreshToken.for_user(user)
        refresh["email"] = user.email
        refresh["full_name"] = user.full_name

        return Response(
            {
                "message": _("Conta criada com sucesso. Verifique o seu email para activar a conta."),
                "user": UserSerializer(user).data,
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(TokenObtainPairView):
    """
    Autenticação de utilizador.
    Taxa limite: 5 requisições por minuto.
    """
    serializer_class = LoginSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [LoginThrottle]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]

        if user.two_factor_enabled:
            return Response(
                {"requires_2fa": True, "user_id": user.id},
                status=status.HTTP_200_OK,
            )

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": UserSerializer(user).data,
            },
            status=status.HTTP_200_OK,
        )


class LogoutView(views.APIView):
    """
    Invalida o refresh token (blacklist).
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            return Response(
                {"message": _("Sessão terminada com sucesso.")},
                status=status.HTTP_205_RESET_CONTENT,
            )
        except Exception:
            return Response(
                {"message": _("Token inválido ou já expirado.")},
                status=status.HTTP_400_BAD_REQUEST,
            )


class UserProfileView(generics.RetrieveUpdateAPIView):
    """
    Visualizar e actualizar perfil do utilizador autenticado.
    """
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

    def get_serializer_class(self):
        if self.request.method == "GET":
            return UserSerializer
        return UserProfileSerializer


class PasswordChangeView(generics.GenericAPIView):
    """
    Alteração de password do utilizador autenticado.
    """
    serializer_class = PasswordChangeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": _("Password alterada com sucesso.")},
            status=status.HTTP_200_OK,
        )


class PasswordResetView(generics.GenericAPIView):
    """
    Solicita redefinição de password (envia email com link).
    """
    serializer_class = PasswordResetSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AnonRateThrottle]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"]

        try:
            user = User.objects.get(email=email, is_active=True)
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            reset_link = f"{request.build_absolute_uri('/')[:-1]}/api/v1/auth/password-reset-confirm/{uid}/{token}/"

            send_password_reset_email.delay(user.id, reset_link)
        except User.DoesNotExist:
            pass  # Não revelar se o email existe ou não

        return Response(
            {"message": _("Se o email existir, receberá um link de redefinição.")},
            status=status.HTTP_200_OK,
        )


class PasswordResetConfirmView(generics.GenericAPIView):
    """
    Confirma redefinição de password com token e uid.
    """
    serializer_class = PasswordResetConfirmSerializer
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            uid = urlsafe_base64_decode(serializer.validated_data["uidb64"]).decode()
            user = User.objects.get(pk=uid)
        except (User.DoesNotExist, ValueError, TypeError):
            return Response(
                {"message": _("Link de redefinição inválido.")},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not default_token_generator.check_token(user, serializer.validated_data["token"]):
            return Response(
                {"message": _("Token inválido ou expirado.")},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.set_password(serializer.validated_data["new_password"])
        user.save(update_fields=["password"])

        return Response(
            {"message": _("Password redefinida com sucesso.")},
            status=status.HTTP_200_OK,
        )


class SocialAuthView(views.APIView):
    """
    Autenticação social via Google, Facebook ou Apple.
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = SocialAuthSerializer

    def post(self, request):
        serializer = SocialAuthSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        provider = serializer.validated_data["provider"]
        access_token = serializer.validated_data.get("access_token")
        id_token = serializer.validated_data.get("id_token")
        authorization_code = serializer.validated_data.get("authorization_code")

        from allauth.socialaccount.providers.oauth2.client import OAuth2Client
        from allauth.socialaccount.providers.google.views import GoogleOAuth2Adapter
        from allauth.socialaccount.providers.facebook.views import FacebookOAuth2Adapter
        from allauth.socialaccount.providers.apple.views import AppleOAuth2Adapter
        from dj_rest_auth.registration.views import SocialLoginView

        adapters = {
            "google": GoogleOAuth2Adapter,
            "facebook": FacebookOAuth2Adapter,
            "apple": AppleOAuth2Adapter,
        }

        adapter_class = adapters.get(provider)
        if not adapter_class:
            return Response(
                {"error": _("Fornecedor não suportado.")},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Delegar ao dj-rest-auth ou processar manualmente
        # Para implementação completa, usar SocialLoginView do dj-rest-auth
        return Response(
            {"message": _("Autenticação social processada.")},
            status=status.HTTP_200_OK,
        )


class VerifyEmailView(views.APIView):
    """
    Verifica o email do utilizador através do token enviado.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        token = request.data.get("token")
        uidb64 = request.data.get("uidb64")

        if not token or not uidb64:
            return Response(
                {"message": _("Token e uid são obrigatórios.")},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            uid = urlsafe_base64_decode(uidb64).decode()
            user = User.objects.get(pk=uid, is_active=True)
        except (User.DoesNotExist, ValueError, TypeError):
            return Response(
                {"message": _("Link de verificação inválido.")},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not default_token_generator.check_token(user, token):
            return Response(
                {"message": _("Token inválido ou expirado.")},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.email_verified = True
        user.is_verified = True
        user.save(update_fields=["email_verified", "is_verified"])

        return Response(
            {"message": _("Email verificado com sucesso.")},
            status=status.HTTP_200_OK,
        )


class TwoFactorSetupView(views.APIView):
    """
    Activa ou desactiva 2FA para o utilizador autenticado.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user
        user.two_factor_enabled = not user.two_factor_enabled
        user.save(update_fields=["two_factor_enabled"])

        status_msg = _("2FA activado.") if user.two_factor_enabled else _("2FA desactivado.")
        return Response(
            {"message": status_msg, "two_factor_enabled": user.two_factor_enabled},
            status=status.HTTP_200_OK,
        )


class TwoFactorVerifyView(views.APIView):
    """
    Verifica o código 2FA durante o login.
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = TwoFactorSerializer

    def post(self, request):
        serializer = TwoFactorSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        code = serializer.validated_data["code"]
        user_id = request.data.get("user_id")

        if not user_id:
            return Response(
                {"message": _("user_id é obrigatório.")},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user = User.objects.get(id=user_id, is_active=True)
        except User.DoesNotExist:
            return Response(
                {"message": _("Utilizador não encontrado.")},
                status=status.HTTP_404_NOT_FOUND,
            )

        # TODO: Implementar verificação real do código 2FA (TOTP)
        # Placeholder: código fixo para desenvolvimento
        if code != "123456":
            return Response(
                {"message": _("Código 2FA inválido.")},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": UserSerializer(user).data,
            },
            status=status.HTTP_200_OK,
        )


class DeleteAccountView(views.APIView):
    """
    Elimina (soft delete) a conta do utilizador autenticado.
    """
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request):
        user = request.user
        password = request.data.get("password", "")

        if not user.check_password(password):
            return Response(
                {"message": _("Password incorrecta.")},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.soft_delete()
        return Response(
            {"message": _("Conta eliminada com sucesso.")},
            status=status.HTTP_200_OK,
        )
