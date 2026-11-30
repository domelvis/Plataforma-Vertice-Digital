"""Regras de negócio de leads, isoladas das views (testáveis sem HTTP)."""

from django.db import transaction

from apps.customers.models import Company, Customer

from .models import Lead, LeadStatus

FREE_EMAIL_DOMAINS = {
    "gmail.com", "hotmail.com", "outlook.com", "yahoo.com", "yahoo.com.br", "bol.com.br", "uol.com.br",
    "icloud.com", "live.com",
}


def compute_score(*, email: str, phone: str, company_name: str, message: str) -> int:
    """Pontuação heurística (0–100). Simples e explicável de propósito; ML só quando houver dados."""
    score = 10
    domain = email.rsplit("@", 1)[-1].lower() if "@" in email else ""
    if domain and domain not in FREE_EMAIL_DOMAINS:
        score += 30  # e-mail corporativo
    if phone:
        score += 15
    if company_name:
        score += 15
    length = len(message.strip())
    if length >= 200:
        score += 30
    elif length >= 60:
        score += 20
    elif length >= 15:
        score += 10
    return min(score, 100)


@transaction.atomic
def convert_lead_to_customer(lead: Lead) -> Customer:
    """Converte lead em cliente (idempotente) e marca o lead como ganho."""
    if lead.customer_id:
        return lead.customer
    company = None
    if lead.company_name:
        company, _ = Company.objects.get_or_create(name=lead.company_name)
    customer, _ = Customer.objects.get_or_create(
        email=lead.email.lower(),
        defaults={"name": lead.name, "phone": lead.phone, "company": company},
    )
    lead.customer = customer
    lead.status = LeadStatus.WON
    lead.save(update_fields=["customer", "status", "updated_at"])
    return customer
