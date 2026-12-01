import json
from typing import Any

from .models import AuditLog

MUTATING_METHODS = {"POST", "PUT", "PATCH", "DELETE"}
SENSITIVE_KEYS = {"password", "new_password", "old_password", "token", "access", "refresh", "secret", "api_key"}


def _sanitize(data: Any, depth: int = 0) -> Any:
    if depth > 3:
        return "[nested]"
    if isinstance(data, dict):
        return {
            str(k): ("***" if str(k).lower() in SENSITIVE_KEYS else _sanitize(v, depth + 1))
            for k, v in list(data.items())[:25]
        }
    if isinstance(data, list):
        return [_sanitize(item, depth + 1) for item in data[:10]]
    if isinstance(data, str) and len(data) > 200:
        return data[:200] + "…"
    return data


def _extract_payload(request) -> dict:
    if not request.body:
        return {}
    content_type = request.META.get("CONTENT_TYPE", "")
    if "application/json" in content_type:
        try:
            parsed = json.loads(request.body.decode("utf-8"))
            sanitized = _sanitize(parsed)
            return sanitized if isinstance(sanitized, dict) else {"items": sanitized}
        except (ValueError, UnicodeDecodeError):
            return {"raw": "[invalid-json]"}
    return {"content_type": content_type[:80]}


def _client_ip(request) -> str | None:
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR")


class AuditLogMiddleware:
    """Registra requisições mutáveis (POST, PUT, PATCH, DELETE) na tabela AuditLog."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        payload = _extract_payload(request) if request.method in MUTATING_METHODS else {}
        response = self.get_response(request)

        if request.method in MUTATING_METHODS and request.path.startswith("/api/"):
            user = getattr(request, "user", None)
            is_auth = bool(user and getattr(user, "is_authenticated", False))
            try:
                AuditLog.objects.create(
                    actor=user if is_auth else None,
                    actor_email=getattr(user, "email", "") if is_auth else "",
                    method=request.method,
                    path=request.path[:255],
                    status_code=response.status_code,
                    ip_address=_client_ip(request),
                    user_agent=request.META.get("HTTP_USER_AGENT", "")[:255],
                    payload_summary=payload,
                )
            except Exception:
                # Nunca interrompe a resposta caso a gravação de auditoria falhe (ex.: antes da migration)
                pass

        return response
