from django.conf import settings
from django.db import models

from common.models import UUIDModel


class LeadStatus(models.TextChoices):
    NEW = "new", "Novo"
    CONTACTED = "contacted", "Contatado"
    QUALIFIED = "qualified", "Qualificado"
    PROPOSAL = "proposal", "Proposta enviada"
    WON = "won", "Ganho"
    LOST = "lost", "Perdido"


class LeadSource(models.TextChoices):
    WEB = "web", "Site"
    WHATSAPP = "whatsapp", "WhatsApp"
    REFERRAL = "referral", "Indicação"
    OTHER = "other", "Outro"


class Lead(UUIDModel):
    name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=30, blank=True)
    company_name = models.CharField(max_length=200, blank=True)
    message = models.TextField(blank=True)
    source = models.CharField(max_length=16, choices=LeadSource.choices, default=LeadSource.WEB)
    status = models.CharField(max_length=16, choices=LeadStatus.choices, default=LeadStatus.NEW, db_index=True)
    score = models.PositiveSmallIntegerField(default=0, help_text="0–100, calculado por regras.")
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="assigned_leads"
    )
    customer = models.ForeignKey(
        "customers.Customer", null=True, blank=True, on_delete=models.SET_NULL, related_name="leads"
    )

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["status", "-created_at"]), models.Index(fields=["email"])]

    def __str__(self) -> str:
        return f"{self.name} ({self.get_status_display()})"
