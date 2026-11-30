import pytest

from apps.blog.models import Post, PostStatus
from apps.portfolio.models import CaseStudy
from apps.services_catalog.models import Category, Service

pytestmark = pytest.mark.django_db


@pytest.fixture
def catalog():
    cat = Category.objects.create(name="Eng", slug="eng")
    Service.objects.create(category=cat, name="Ativo", slug="ativo", summary="s")
    Service.objects.create(category=cat, name="Inativo", slug="inativo", summary="s", is_active=False)
    CaseStudy.objects.create(title="Pub", slug="pub", client_name="C", summary="s")
    CaseStudy.objects.create(title="Rasc", slug="rasc", client_name="C", summary="s", is_published=False)
    Post.objects.create(title="Pub", slug="post-pub", excerpt="e", body="b " * 10, status=PostStatus.PUBLISHED)
    Post.objects.create(title="Rasc", slug="post-rasc", excerpt="e", body="b", status=PostStatus.DRAFT)


def test_anonymous_sees_only_published(api, catalog):
    assert [s["slug"] for s in api.get("/api/v1/services/").json()] == ["ativo"]
    assert [c["slug"] for c in api.get("/api/v1/portfolio/cases/").json()["results"]] == ["pub"]
    assert [p["slug"] for p in api.get("/api/v1/blog/posts/").json()["results"]] == ["post-pub"]
    assert api.get("/api/v1/blog/posts/post-rasc/").status_code == 404


def test_staff_sees_drafts(staff_api, catalog):
    assert staff_api.get("/api/v1/blog/posts/post-rasc/").status_code == 200
    assert len(staff_api.get("/api/v1/services/").json()) == 2


def test_writes_require_staff(api, client_api, staff_api, catalog):
    body = {"title": "Novo", "slug": "novo", "excerpt": "e", "body": "b"}
    assert api.post("/api/v1/blog/posts/", body).status_code == 401
    assert client_api.post("/api/v1/blog/posts/", body).status_code == 403
    r = staff_api.post("/api/v1/blog/posts/", {**body, "status": "published"})
    assert r.status_code == 201 and r.json()["published_at"] is not None


def test_published_at_set_automatically():
    p = Post.objects.create(title="x", slug="x", excerpt="e", body="b", status=PostStatus.PUBLISHED)
    assert p.published_at is not None


def test_openapi_schema_and_health(api):
    assert api.get("/health/").json() == {"status": "ok"}
    schema = api.get("/api/schema/")
    assert schema.status_code == 200
    assert b"/api/v1/leads/" in schema.content
