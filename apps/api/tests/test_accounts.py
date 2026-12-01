import pytest
from django.core import mail

from apps.accounts.models import Role, User

pytestmark = pytest.mark.django_db

REGISTER = "/api/v1/auth/register/"
LOGIN = "/api/v1/auth/login/"
ME = "/api/v1/auth/me/"


def test_register_creates_client_and_sends_welcome_email(api, django_capture_on_commit_callbacks):
    with django_capture_on_commit_callbacks(execute=True):
        r = api.post(REGISTER, {"email": "Novo@Empresa.com", "full_name": "Novo", "password": "Str0ng!Pass#1"})
    assert r.status_code == 201
    user = User.objects.get(email="novo@empresa.com")
    assert user.role == Role.CLIENT and not user.is_staff
    assert "password" not in r.json()
    assert len(mail.outbox) == 1


def test_register_cannot_escalate_role(api):
    r = api.post(REGISTER, {"email": "x@y.com", "password": "Str0ng!Pass#1", "role": "admin", "is_superuser": True})
    assert r.status_code == 201
    user = User.objects.get(email="x@y.com")
    assert user.role == Role.CLIENT and not user.is_superuser


def test_register_rejects_duplicate_and_weak_password(api, client_user):
    dup = api.post(REGISTER, {"email": client_user.email, "password": "Str0ng!Pass#1"})
    assert dup.status_code == 400
    weak = api.post(REGISTER, {"email": "a@b.com", "password": "12345678"})
    assert weak.status_code == 400
    assert weak.json()["error"]["status"] == 400


def test_login_returns_tokens_and_me_works(api, client_user):
    r = api.post(LOGIN, {"email": client_user.email, "password": "Str0ng!Pass#1"})
    assert r.status_code == 200
    body = r.json()
    assert {"access", "refresh", "user"} <= body.keys()
    assert body["user"]["role"] == "client"
    api.credentials(HTTP_AUTHORIZATION=f"Bearer {body['access']}")
    me = api.get(ME)
    assert me.status_code == 200 and me.json()["email"] == client_user.email


def test_login_wrong_password(api, client_user):
    assert api.post(LOGIN, {"email": client_user.email, "password": "errada"}).status_code == 401


def test_me_requires_auth_and_cannot_change_role(api, client_user):
    assert api.get(ME).status_code == 401
    api.force_authenticate(client_user)
    r = api.patch(ME, {"full_name": "Outro Nome", "role": "admin"})
    assert r.status_code == 200
    client_user.refresh_from_db()
    assert client_user.full_name == "Outro Nome" and client_user.role == Role.CLIENT


def test_staff_flag_derived_from_role():
    u = User.objects.create_user(email="m@t.dev", password="x", role=Role.MANAGER)
    assert u.is_staff
    u.role = Role.CLIENT
    u.save()
    assert not u.is_staff
