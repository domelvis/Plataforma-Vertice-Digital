from django.db import models

from common.models import UUIDModel


class Page(UUIDModel):
    """Conteúdo institucional editável (ex.: home, sobre). `body` é JSON livre por seção."""

    slug = models.SlugField(unique=True)
    title = models.CharField(max_length=200)
    body = models.JSONField(default=dict, blank=True)
    seo_title = models.CharField(max_length=70, blank=True)
    seo_description = models.CharField(max_length=160, blank=True)
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ["slug"]

    def __str__(self) -> str:
        return self.title
