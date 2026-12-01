import pytest

from apps.customers.models import Customer
from apps.projects.models import Project, Task

pytestmark = pytest.mark.django_db

URL = "/api/v1/projects/"


@pytest.fixture
def world(client_user):
    mine = Customer.objects.create(name="Eu", email="eu@x.com", user=client_user)
    other = Customer.objects.create(name="Outro", email="outro@x.com")
    p_mine = Project.objects.create(customer=mine, name="Meu projeto", budget=1000)
    p_other = Project.objects.create(customer=other, name="Projeto alheio", budget=2000)
    Task.objects.create(project=p_mine, title="t1", status="done")
    Task.objects.create(project=p_mine, title="t2", status="todo")
    return p_mine, p_other


def test_client_sees_only_own_projects_without_budget(client_api, world):
    mine, other = world
    r = client_api.get(URL)
    assert r.status_code == 200
    results = r.json()["results"]
    assert [p["name"] for p in results] == ["Meu projeto"]
    assert "budget" not in results[0]
    assert results[0]["progress"] == 50
    assert client_api.get(f"{URL}{other.id}/").status_code == 404  # sem vazamento de existência (IDOR)


def test_client_cannot_write(client_api, world):
    mine, _ = world
    assert client_api.patch(f"{URL}{mine.id}/", {"name": "hack"}).status_code == 403
    assert client_api.post(f"{URL}tasks/", {"project": str(mine.id), "title": "x"}).status_code == 403
    assert client_api.get(f"{URL}proposals/").status_code == 403


def test_staff_full_access_and_detail_has_tasks(staff_api, world):
    mine, other = world
    r = staff_api.get(URL)
    assert r.json()["count"] == 2
    detail = staff_api.get(f"{URL}{mine.id}/").json()
    assert len(detail["tasks"]) == 2 and detail["budget"] == "1000.00"
    assert staff_api.patch(f"{URL}{other.id}/", {"status": "done"}).status_code == 200


def test_anonymous_denied(api, world):
    assert api.get(URL).status_code == 401


def test_listing_is_not_n_plus_one(staff_api, world, django_assert_max_num_queries):
    customer = Customer.objects.first()
    for i in range(10):
        p = Project.objects.create(customer=customer, name=f"P{i}")
        Task.objects.create(project=p, title="t")
    with django_assert_max_num_queries(8):
        assert staff_api.get(URL).status_code == 200
