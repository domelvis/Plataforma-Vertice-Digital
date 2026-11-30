"""Serviço de integrações (Flask): webhooks de terceiros -> Django.

Responsabilidade única: receber eventos externos, validar a assinatura e repassar ao núcleo (Django)
pela rota interna autenticada. NÃO tem banco próprio nem regras de negócio.
"""

from flask import Flask, jsonify

from .config import Config
from .webhooks import bp as webhooks_bp


def create_app(config: Config | None = None) -> Flask:
    app = Flask(__name__)
    app.config["SETTINGS"] = config or Config.from_env()
    app.config["MAX_CONTENT_LENGTH"] = 256 * 1024  # 256 KB: webhooks são pequenos

    @app.get("/health")
    def health():
        return jsonify(status="ok", service="integrations")

    app.register_blueprint(webhooks_bp, url_prefix="/webhooks")

    @app.errorhandler(413)
    def too_large(_e):
        return jsonify(error="payload muito grande"), 413

    return app
