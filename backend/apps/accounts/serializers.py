from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.utils.translation import gettext_lazy as _
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import User


class UserSerializer(serializers.ModelSerializer):
    """Serializer completo do utilizador."""

    age = serializers.IntegerField(read_only=True)
    is_deleted = serializers.BooleanField(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "username",
            "full_name",
            "phone",
            "avatar",
            "bio",
            "date_of_birth",
            "age",
            "country",
            "city",
            "state",
            "is_student",
            "is_teacher",
            "is_affiliate",
            "is_verified",
            "email_verified",
            "two_factor_enabled",
            "referral_code",
            "level",
            "xp_points",
            "streak_days",
            "last_active",
            "created_at",
            "updated_at",
            "is_deleted",
        ]
        read_only_fields = [
            "id",
            "referral_code",
            "level",
            "xp_points",
            "streak_days",
            "last_active",
            "created_at",
            "updated_at",
            "is_verified",
            "email_verified",
            "is_deleted",
        ]


class UserProfileSerializer(serializers.ModelSerializer):
    """Serializer para actualização de perfil pelo próprio utilizador."""

    class Meta:
        model = User
        fields = [
            "username",
            "full_name",
            "phone",
            "avatar",
            "bio",
            "date_of_birth",
            "country",
            "city",
            "state",
        ]

    def validate_avatar(self, value: str) -> str:
        if value and not value.startswith(("http://", "https://", "cloudinary://")):
            raise serializers.ValidationError(_("URL de avatar inválido."))
        return value


class RegisterSerializer(serializers.ModelSerializer):
    """Serializer para registo de novo utilizador."""

    password = serializers.CharField(write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            "email",
            "full_name",
            "password",
            "password_confirm",
            "phone",
            "referral_code",
        ]

    def validate_email(self, value: str) -> str:
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(_("Este email já está registado."))
        return value.lower()

    def validate(self, attrs: dict) -> dict:
        if attrs["password"] != attrs.pop("password_confirm"):
            raise serializers.ValidationError({"password_confirm": _("As passwords não coincidem.")})

        referral_code = attrs.get("referral_code")
        if referral_code:
            try:
                referrer = User.objects.get(referral_code=referral_code, is_active=True)
                attrs["referred_by"] = referrer
            except User.DoesNotExist:
                raise serializers.ValidationError(
                    {"referral_code": _("Código de referência inválido.")}
                )

        return attrs

    def create(self, validated_data: dict) -> User:
        validated_data.pop("referral_code", None)
        referred_by = validated_data.pop("referred_by", None)
        user = User.objects.create_user(**validated_data)
        if referred_by:
            user.referred_by = referred_by
            user.save(update_fields=["referred_by"])
        return user


class LoginSerializer(serializers.Serializer):
    """Serializer para autenticação."""

    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs: dict) -> dict:
        email = attrs.get("email", "").lower().strip()
        password = attrs.get("password", "")

        if not email or not password:
            raise serializers.ValidationError(_("Email e password são obrigatórios."))

        user = authenticate(request=self.context.get("request"), email=email, password=password)

        if not user:
            raise serializers.ValidationError(_("Credenciais inválidas."))

        if not user.is_active:
            raise serializers.ValidationError(_("Conta desativada."))

        attrs["user"] = user
        return attrs


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Serializer JWT personalizado que inclui dados do utilizador no token."""

    @classmethod
    def get_token(cls, user: User):
        token = super().get_token(user)
        token["email"] = user.email
        token["full_name"] = user.full_name
        token["is_student"] = user.is_student
        token["is_teacher"] = user.is_teacher
        token["is_verified"] = user.is_verified
        return token

    def validate(self, attrs: dict) -> dict:
        data = super().validate(attrs)
        user = self.user
        user.update_last_active()

        data["user"] = UserSerializer(user).data
        data["requires_2fa"] = user.two_factor_enabled
        return data


class PasswordChangeSerializer(serializers.Serializer):
    """Serializer para alteração de password."""

    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, validators=[validate_password])
    new_password_confirm = serializers.CharField(write_only=True)

    def validate_old_password(self, value: str) -> str:
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError(_("Password actual incorrecta."))
        return value

    def validate(self, attrs: dict) -> dict:
        if attrs["new_password"] != attrs["new_password_confirm"]:
            raise serializers.ValidationError(
                {"new_password_confirm": _("As passwords não coincidem.")}
            )
        if attrs["old_password"] == attrs["new_password"]:
            raise serializers.ValidationError(
                {"new_password": _("A nova password deve ser diferente da actual.")}
            )
        return attrs

    def save(self, **kwargs) -> User:
        user = self.context["request"].user
        user.set_password(self.validated_data["new_password"])
        user.save(update_fields=["password"])
        return user


class PasswordResetSerializer(serializers.Serializer):
    """Serializer para solicitar redefinição de password."""

    email = serializers.EmailField()

    def validate_email(self, value: str) -> str:
        email = value.lower().strip()
        if not User.objects.filter(email=email, is_active=True).exists():
            raise serializers.ValidationError(_("Não existe conta activa com este email."))
        return email


class PasswordResetConfirmSerializer(serializers.Serializer):
    """Serializer para confirmar redefinição de password."""

    token = serializers.CharField()
    uidb64 = serializers.CharField()
    new_password = serializers.CharField(write_only=True, validators=[validate_password])
    new_password_confirm = serializers.CharField(write_only=True)

    def validate(self, attrs: dict) -> dict:
        if attrs["new_password"] != attrs["new_password_confirm"]:
            raise serializers.ValidationError(
                {"new_password_confirm": _("As passwords não coincidem.")}
            )
        return attrs


class SocialAuthSerializer(serializers.Serializer):
    """Serializer para autenticação social (Google, Facebook, Apple)."""

    provider = serializers.ChoiceField(choices=["google", "facebook", "apple"])
    access_token = serializers.CharField(required=False, allow_blank=True)
    id_token = serializers.CharField(required=False, allow_blank=True)
    authorization_code = serializers.CharField(required=False, allow_blank=True)


class TwoFactorSerializer(serializers.Serializer):
    """Serializer para verificação 2FA."""

    code = serializers.CharField(max_length=6, min_length=6)

    def validate_code(self, value: str) -> str:
        if not value.isdigit():
            raise serializers.ValidationError(_("O código deve conter apenas dígitos."))
        return value
