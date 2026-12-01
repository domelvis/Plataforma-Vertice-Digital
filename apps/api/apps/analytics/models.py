from django.conf import settings
from django.db import models

from common.models import UUIDModel


class AuditLog(UUIDModel):
    """Registro de requisições mutáveis e alterações na API."""

    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="audit_logs",
    )
    actor_email = models.EmailField(blank=True)
    method = models.CharField(max_length=10)
    path = models.CharField(max_length=255, db_index=True)
    status_code = models.PositiveSmallIntegerField(db_index=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.CharField(max_length=255, blank=True)
    payload_summary = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["-created_at"]),
            models.Index(fields=["method", "status_code"]),
        ]

    def __str__(self) -> str:
        return f"[{self.method}] {self.path} ({self.status_code}) - {self.actor_email or 'anônimo'}"
