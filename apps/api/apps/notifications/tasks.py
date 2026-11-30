import logging

from celery import shared_task
from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.mail import send_mail

logger = logging.getLogger(__name__)


@shared_task(bind=True, autoretry_for=(OSError,), retry_backoff=True, max_retries=3)
def notify_new_lead(self, lead_id: str) -> None:
    """Cria notificação in-app para a equipe e envia e-mail ao comercial."""
    from apps.leads.models import Lead

    from .models import Notification

    lead = Lead.objects.filter(pk=lead_id).first()
    if lead is None:
        logger.warning("notify_new_lead: lead %s não encontrado", lead_id)
        return

    User = get_user_model()
    staff = User.objects.filter(role__in=["admin", "manager", "member"], is_active=True)
    Notification.objects.bulk_create(
        [
            Notification(
                user=u,
                kind="lead.new",
                title=f"Novo lead: {lead.name}",
                body=f"{lead.email} · score {lead.score}",
                link=f"/admin/leads?id={lead.id}",
            )
            for u in staff
        ]
    )
    send_mail(
        subject=f"[Vértice] Novo lead: {lead.name}",
        message=f"Nome: {lead.name}\nE-mail: {lead.email}\nEmpresa: {lead.company_name}\nScore: {lead.score}\n\n{lead.message}",
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=settings.NOTIFY_STAFF_EMAILS,
    )
    logger.info("notify_new_lead enviado lead=%s", lead_id)


@shared_task(bind=True, autoretry_for=(OSError,), retry_backoff=True, max_retries=3)
def send_welcome_email(self, user_id: str) -> None:
    User = get_user_model()
    user = User.objects.filter(pk=user_id).first()
    if user is None:
        return
    send_mail(
        subject="Bem-vindo(a) à Vértice Digital",
        message=f"Olá, {user.full_name or user.email}! Sua conta no portal foi criada.",
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
    )
