import re
from datetime import date

from django.core.exceptions import ValidationError
from django.utils.deconstruct import deconstructible
from django.utils.translation import gettext_lazy as _


@deconstructible
class PasswordStrengthValidator:
    """
    Valida a força da password exigindo maiúsculas, minúsculas, números e caracteres especiais.
    """

    def __init__(self, min_length: int = 8):
        self.min_length = min_length

    def validate(self, password: str, user=None) -> None:
        if len(password) < self.min_length:
            raise ValidationError(
                _(f"A password deve ter pelo menos {self.min_length} caracteres.")
            )
        if not re.search(r"[A-Z]", password):
            raise ValidationError(
                _("A password deve conter pelo menos uma letra maiúscula.")
            )
        if not re.search(r"[a-z]", password):
            raise ValidationError(
                _("A password deve conter pelo menos uma letra minúscula.")
            )
        if not re.search(r"\d", password):
            raise ValidationError(
                _("A password deve conter pelo menos um número.")
            )
        if not re.search(r"[!@#$%^&*(),._\-+?\":{}|<>~`\[\]\\;'\/]",
                         password):
            raise ValidationError(
                _("A password deve conter pelo menos um caractere especial.")
            )

    def get_help_text(self) -> str:
        return _(
            f"A password deve ter pelo menos {self.min_length} caracteres, "
            "incluindo maiúsculas, minúsculas, números e caracteres especiais."
        )


def validate_phone(value: str) -> None:
    """
    Valida número de telefone no formato internacional (+245 ... para Guiné-Bissau).
    """
    pattern = r"^\+245[9]\d{7}$"
    if not re.match(pattern, value):
        raise ValidationError(
            _("Número de telefone inválido. Use o formato +2459XXXXXXX (Guiné-Bissau).")
        )


def validate_birth_date(value: date) -> None:
    """
    Valida que a data de nascimento é plausível (maior de 5 anos, menor de 120 anos).
    """
    today = date.today()
    age = today.year - value.year - ((today.month, today.day) < (value.month, value.day))
    if age < 5:
        raise ValidationError(_("Data de nascimento inválida. Utilizador deve ter pelo menos 5 anos."))
    if age > 120:
        raise ValidationError(_("Data de nascimento inválida. Idade máxima é 120 anos."))
