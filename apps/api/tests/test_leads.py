import pytest
from django.core import mail

from apps.leads.models import Lead, LeadStatus
from apps.leads.services import compute_score, convert_lead_to_customer
from apps.notifications.models import Notification

pytestmark = pytest.mark.django_db

URL = "/api/v1/leads/"
PAYLOAD = {"name": "Maria", "email": "maria@empresa.com.br", "phone": "+5511999990000",
           "company_name": "Empresa", "message": "Quero uma plataforma web com IA para o atendimento ao cliente."}


def test_public_can_create_lead_without_leaking_internal_fields(api, member_user, django_capture_on_commit_callbacks):
    with django_capture_on_commit_callbacks(execute=True):
        r = api.post(URL, PAYLOAD)
    assert r.status_code == 201
    assert set(r.json()) == {"id", "detail"}
    lead = Lead.objects.get()
    assert lead.status == LeadStatus.NEW and lead.score > 50
    assert Notification.objects.filter(user=member_user, kind="lead.new").count() == 1
    assert len(mail.outbox) == 1


def test_honeypot_rejects_bots(api):
    r = api.post(URL, {**PAYLOAD, "website": "http://spam.example"})
    assert r.status_code == 400 and Lead.objects.count() == 0


def test_cannot_set_status_or_score_on_public_create(api):
    api.post(URL, {**PAYLOAD, "status": "won", "score": 100, "source": "referral"})
    lead = Lead.objects.get()
    assert lead.status == LeadStatus.NEW and lead.source == "web" and lead.score != 100


def test_invalid_email_rejected(api):
    assert api.post(URL, {**PAYLOAD, "email": "nao-e-email"}).status_code == 400


def test_list_is_staff_only(api, client_api, staff_api):
    Lead.objects.create(name="A", email="a@a.com")
    assert api.get(URL).status_code == 401
    assert client_api.get(URL).status_code == 403
    r = staff_api.get(URL)
    assert r.status_code == 200 and r.json()["count"] == 1


def test_staff_updates_status_and_filters(staff_api):
    lead = Lead.objects.create(name="A", email="a@a.com")
    Lead.objects.create(name="B", email="b@b.com", status=LeadStatus.WON)
    assert staff_api.patch(f"{URL}{lead.id}/", {"status": "contacted", "score": 1}).status_code == 200
    lead.refresh_from_db()
    assert lead.status == "contacted" and lead.score == 0  # score é somente leitura
    assert staff_api.get(URL, {"status": "won"}).json()["count"] == 1


def test_convert_lead_is_idempotent(staff_api):
    lead = Lead.objects.create(name="Cli", email="Cli@Empresa.com", company_name="Empresa X")
    r1 = staff_api.post(f"{URL}{lead.id}/convert/")
    r2 = staff_api.post(f"{URL}{lead.id}/convert/")
    assert r1.status_code == 201 and r1.json()["id"] == r2.json()["id"]
    lead.refresh_from_db()
    assert lead.status == LeadStatus.WON and lead.customer.company.name == "Empresa X"


def test_ingest_requires_internal_token(api, settings):
    body = {"name": "Zap", "email": "zap@empresa.com", "source": "whatsapp", "message": "Olá"}
    assert api.post(f"{URL}ingest/", body).status_code == 403
    assert api.post(f"{URL}ingest/", body, HTTP_X_INTERNAL_TOKEN="errado").status_code == 403
    ok = api.post(f"{URL}ingest/", body, HTTP_X_INTERNAL_TOKEN=settings.INTERNAL_API_TOKEN)
    assert ok.status_code == 201 and Lead.objects.get().source == "whatsapp"


@pytest.mark.parametrize(
    ("kwargs", "low", "high"),
    [
        (dict(email="a@gmail.com", phone="", company_name="", message=""), 0, 20),
        (dict(email="a@empresa.com", phone="1", company_name="X", message="x" * 250), 90, 100),
    ],
)
def test_compute_score_bounds(kwargs, low, high):
    assert low <= compute_score(**kwargs) <= high


def test_convert_service_reuses_existing_customer():
    a = Lead.objects.create(name="A", email="same@x.com")
    b = Lead.objects.create(name="B", email="same@x.com")
    assert convert_lead_to_customer(a).id == convert_lead_to_customer(b).id
