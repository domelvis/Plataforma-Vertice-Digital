import pytest
from django.core.cache import cache
from rest_framework.test import APIClient

from apps.accounts.models import Role, User


@pytest.fixture(autouse=True)
def _clean_cache():
    cache.clear()


@pytest.fixture
def api():
    return APIClient()


def _make_user(email: str, role: str) -> User:
    return User.objects.create_user(email=email, password="Str0ng!Pass#1", full_name=email.split("@")[0], role=role)


@pytest.fixture
def admin_user(db):
    return _make_user("admin@test.dev", Role.ADMIN)


@pytest.fixture
def member_user(db):
    return _make_user("member@test.dev", Role.MEMBER)


@pytest.fixture
def client_user(db):
    return _make_user("client@test.dev", Role.CLIENT)


@pytest.fixture
def staff_api(member_user):
    c = APIClient()
    c.force_authenticate(member_user)
    return c


@pytest.fixture
def client_api(client_user):
    c = APIClient()
    c.force_authenticate(client_user)
    return c
