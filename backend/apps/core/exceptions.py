from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is not None:
        code = getattr(exc, "default_code", "error")
        detail = response.data

        errors = []
        if isinstance(detail, dict):
            for field, messages in detail.items():
                if isinstance(messages, list):
                    for msg in messages:
                        errors.append(
                            {
                                "field": field,
                                "message": str(msg),
                            }
                        )
                else:
                    errors.append(
                        {
                            "field": field,
                            "message": str(messages),
                        }
                    )
        elif isinstance(detail, list):
            for item in detail:
                if isinstance(item, dict):
                    errors.append(item)
                else:
                    errors.append({"field": None, "message": str(item)})
        else:
            errors.append({"field": None, "message": str(detail)})

        payload = {
            "success": False,
            "error": {
                "code": code,
                "message": response.status_text,
                "details": errors,
            },
        }
        return Response(payload, status=response.status_code)

    return response


class ServiceException(Exception):
    default_code = "service_error"
    default_detail = "A service error occurred."
    status_code = status.HTTP_500_INTERNAL_SERVER_ERROR

    def __init__(self, detail=None, code=None):
        self.detail = detail or self.default_detail
        self.code = code or self.default_code


class PaymentException(ServiceException):
    default_code = "payment_error"
    default_detail = "A payment error occurred."
    status_code = status.HTTP_402_PAYMENT_REQUIRED


class CertificateException(ServiceException):
    default_code = "certificate_error"
    default_detail = "A certificate error occurred."
    status_code = status.HTTP_400_BAD_REQUEST


class PermissionDeniedException(ServiceException):
    default_code = "permission_denied"
    default_detail = "You do not have permission to perform this action."
    status_code = status.HTTP_403_FORBIDDEN
