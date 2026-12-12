import logging

from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import exception_handler

logger = logging.getLogger(__name__)


def api_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is None:
        # Unexpected crash: log the traceback in the terminal, return clean JSON
        logger.exception("Unhandled API error", exc_info=exc)
        return Response(
            {
                "code": "server_error",
                "message": "Something went wrong on the server.",
                "details": {},
            },
            status=500,
        )

    if isinstance(exc, ValidationError):
        code = "validation_error"
        message = "Please fix the problems below."
        data = response.data
        details = data if isinstance(data, dict) else {"non_field_errors": data}
    else:
        code = getattr(exc, "default_code", "error")
        data = response.data
        detail = data.get("detail") if isinstance(data, dict) else None
        message = str(detail) if detail else "The request failed."
        details = {}

    response.data = {"code": code, "message": message, "details": details}
    return response
