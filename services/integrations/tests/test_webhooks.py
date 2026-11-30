import hashlib
import hmac
import json

import pytest
import requests

from app import create_app
from app.config import Config

CFG = Config(django_url="http://django.test", internal_token="tok", webhook_secret="s3cret")
BODY = {"name": "Zé", "email": "ze@empresa.com", "message": "Olá", "evil": "ignorado"}


@pytest.fixture
def client():
    return create_app(CFG).test_client()


def sign(raw: bytes, secret: str = "s3cret") -> str:
    return "sha256=" + hmac.new(secret.encode(), raw, hashlib.sha256).hexdigest()


def post(client, payload, sig=None):
    raw = json.dumps(payload).encode()
    return client.post("/webhooks/lead", data=raw, headers={"X-Signature": sig or sign(raw),
                                                           "Content-Type": "application/json"})


def test_health(client):
    assert client.get("/health").get_json()["status"] == "ok"


def test_rejects_missing_or_bad_signature(client):
    assert client.post("/webhooks/lead", json=BODY).status_code == 401
    assert post(client, BODY, sig="sha256=deadbeef").status_code == 401
    raw = json.dumps(BODY).encode()
    assert post(client, BODY, sig=sign(raw, "outro")).status_code == 401


def test_forwards_only_whitelisted_fields_with_internal_token(client, monkeypatch):
    seen = {}

    class R:
        status_code = 201

        def json(self):
            return {"id": "abc"}

    def fake_post(url, json, headers, timeout):
        seen.update(url=url, json=json, headers=headers)
        return R()

    monkeypatch.setattr("app.webhooks.requests.post", fake_post)
    r = post(client, BODY)
    assert r.status_code == 201 and r.get_json()["id"] == "abc"
    assert seen["url"] == "http://django.test/api/v1/leads/ingest/"
    assert seen["headers"] == {"X-Internal-Token": "tok"}
    assert "evil" not in seen["json"] and seen["json"]["source"] == "whatsapp"


def test_invalid_source_and_json(client):
    assert post(client, {**BODY, "source": "web"}).status_code == 400
    raw = b"not-json"
    assert client.post("/webhooks/lead", data=raw, headers={"X-Signature": sign(raw)}).status_code == 400


def test_django_down_returns_503_for_provider_retry(client, monkeypatch):
    def boom(*a, **k):
        raise requests.ConnectionError("down")

    monkeypatch.setattr("app.webhooks.requests.post", boom)
    assert post(client, BODY).status_code == 503


def test_django_validation_error_maps_to_422(client, monkeypatch):
    class R:
        status_code = 400

        def json(self):
            return {"error": {"detail": {"email": ["inválido"]}}}

    monkeypatch.setattr("app.webhooks.requests.post", lambda *a, **k: R())
    assert post(client, BODY).status_code == 422


def test_payload_too_large(client):
    r = client.post("/webhooks/lead", data=b"x" * (300 * 1024), headers={"X-Signature": "sha256=00"})
    assert r.status_code == 413
