import json
import logging
from datetime import UTC, datetime


class JsonFormatter(logging.Formatter):
    """Log estruturado em uma linha JSON (fácil de ingerir em Loki/ELK/CloudWatch)."""

    def format(self, record: logging.LogRecord) -> str:
        payload = {
            "ts": datetime.fromtimestamp(record.created, UTC).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        if record.exc_info:
            payload["exc"] = self.formatException(record.exc_info)
        return json.dumps(payload, ensure_ascii=False)
