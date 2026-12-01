import hashlib
import hmac
import logging

import requests
from flask import Blueprint, current_app, jsonify, request

bp = Blueprint("webhooks", __name__)
log = logging.getLogger(__name__)

ALLOWED_SOURCES = {"whatsapp", "referral", "other"}


def _valid_signature(secret: str, body: bytes, header: str) -> bool:
    """Assinatura `sha256=<hex>` sobre o corpo bruto (HMAC-SHA256), comparada em tempo constante."""
    if not header.startswith("sha256="):
        return False
    expected = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, header.removeprefix("sha256="))


@bp.post("/lead")
def inbound_lead():
    """Recebe um contato de um canal externo (ex.: WhatsApp) e cria o lead no Django.

    Payload: {"name", "email", "phone"?, "message"?, "company_name"?, "source"?}
    Header obrigatório: X-Signature: sha256=<hmac do corpo>
    """
    cfg = current_app.config["SETTINGS"]
    body = request.get_data()
    if not _valid_signature(cfg.webhook_secret, body, request.headers.get("X-Signature", "")):
        return jsonify(error="assinatura inválida"), 401

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify(error="JSON inválido"), 400

    source = payload.get("source", "whatsapp")
    if source not in ALLOWED_SOURCES:
        return jsonify(error=f"source deve ser um de {sorted(ALLOWED_SOURCES)}"), 400

    forward = {k: payload[k] for k in ("name", "email", "phone", "message", "company_name") if k in payload}
    forward["source"] = source

    try:
        resp = requests.post(
            f"{cfg.django_url}/api/v1/leads/ingest/",
            json=forward,
            headers={"X-Internal-Token": cfg.internal_token},
            timeout=cfg.request_timeout,
        )
    except requests.RequestException:
        log.exception("falha ao contatar o Django")
        # 503 faz o remetente do webhook tentar novamente (retry do lado do provedor).
        return jsonify(error="serviço de destino indisponível"), 503

    if resp.status_code == 201:
        return jsonify(status="created", id=resp.json().get("id")), 201
    if resp.status_code == 400:
        return jsonify(error="payload rejeitado", detail=resp.json()), 422
    log.error("Django respondeu %s ao ingest", resp.status_code)
    return jsonify(error="erro ao processar"), 502
