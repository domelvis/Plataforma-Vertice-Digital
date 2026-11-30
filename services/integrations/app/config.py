import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Config:
    django_url: str
    internal_token: str
    webhook_secret: str
    request_timeout: float = 5.0

    @classmethod
    def from_env(cls) -> "Config":
        return cls(
            django_url=os.environ.get("DJANGO_INTERNAL_URL", "http://api:8000").rstrip("/"),
            internal_token=os.environ.get("INTERNAL_API_TOKEN", "dev-internal-token-change-me"),
            webhook_secret=os.environ.get("WEBHOOK_SHARED_SECRET", "dev-webhook-secret-change-me"),
        )
