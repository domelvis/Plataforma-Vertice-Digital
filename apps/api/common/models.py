import uuid

from django.db import models


class UUIDModel(models.Model):
    """PK UUID (identificador público) + timestamps. Base de todas as entidades."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
