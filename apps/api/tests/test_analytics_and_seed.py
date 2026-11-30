import pytest
from django.core.management import call_command

from apps.leads.models import Lead, LeadStatus

pytestmark = pytest.mark.django_db


def test_overview_is_staff_only(api, client_api, staff_api):
    url = "/api/v1/analytics/overview/"
    assert api.get(url).status_code == 401
    assert client_api.get(url).status_code == 403
    assert staff_api.get(url).status_code == 200


def test_overview_numbers(staff_api):
    Lead.objects.create(name="a", email="a@a.com", status=LeadStatus.WON)
    Lead.objects.create(name="b", email="b@b.com")
    data = staff_api.get("/api/v1/analytics/overview/").json()
    assert data["totals"]["leads"] == 2
    assert data["conversion_rate"] == 50.0
    assert data["leads_by_status"] == {"won": 1, "new": 1}
    assert len(data["leads_last_30_days"]) == 1


def test_notifications_are_private(member_user, admin_user, staff_api):
    from apps.notifications.models import Notification

    Notification.objects.create(user=member_user, kind="k", title="meu")
    Notification.objects.create(user=admin_user, kind="k", title="alheio")
    r = staff_api.get("/api/v1/notifications/")
    assert [n["title"] for n in r.json()["results"]] == ["meu"]
    assert staff_api.post("/api/v1/notifications/read-all/").json() == {"updated": 1}
    assert Notification.objects.get(title="alheio").is_read is False


def test_seed_demo_runs_and_is_idempotent(settings):
    settings.DEBUG = True
    call_command("seed_demo")
    call_command("seed_demo")
    assert Lead.objects.count() == 6
    from apps.accounts.models import User

    assert User.objects.filter(email="admin@vertice.digital", is_superuser=True).count() == 1


def test_seed_refuses_without_debug(settings):
    from django.core.management.base import CommandError

    settings.DEBUG = False
    with pytest.raises(CommandError):
        call_command("seed_demo")
