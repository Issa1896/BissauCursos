from typing import Any, Optional

from allauth.account.adapter import DefaultAccountAdapter
from allauth.socialaccount.adapter import DefaultSocialAccountAdapter
from django.conf import settings
from django.http import HttpRequest


class AccountAdapter(DefaultAccountAdapter):
    """Adaptador personalizado para gestão de contas allauth."""

    def is_open_for_signup(self, request: HttpRequest) -> bool:
        return getattr(settings, "ACCOUNT_ALLOW_REGISTRATION", True)

    def save_user(self, request: HttpRequest, user, form, commit: bool = True):
        user = super().save_user(request, user, form, commit=False)
        data = form.cleaned_data
        user.full_name = data.get("full_name", user.full_name)
        user.phone = data.get("phone", user.phone or "")
        if commit:
            user.save()
        return user


class SocialAccountAdapter(DefaultSocialAccountAdapter):
    """Adaptador personalizado para login social."""

    def is_open_for_signup(self, request: HttpRequest, sociallogin: Any) -> bool:
        return getattr(settings, "ACCOUNT_ALLOW_REGISTRATION", True)

    def populate_user(self, request: HttpRequest, sociallogin, data: dict) -> Any:
        user = super().populate_user(request, sociallogin, data)
        if not user.full_name:
            user.full_name = data.get("name", "") or f"{data.get('first_name', '')} {data.get('last_name', '')}".strip()
        return user

    def save_user(self, request: HttpRequest, sociallogin, form: Optional[Any] = None, commit: bool = True) -> Any:
        user = super().save_user(request, sociallogin, form, commit=commit)
        user.email_verified = True
        user.is_verified = True
        user.save(update_fields=["email_verified", "is_verified"])
        return user
