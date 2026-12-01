from django.db import models
from django.utils import timezone

from common.models import UUIDModel


class Technology(UUIDModel):
    name = models.CharField(max_length=60, unique=True)
    slug = models.SlugField(unique=True)

    class Meta:
        ordering = ["name"]
        verbose_name_plural = "technologies"

    def __str__(self) -> str:
        return self.name


class CaseStudy(UUIDModel):
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    client_name = models.CharField(max_length=150)
    industry = models.CharField(max_length=80, blank=True)
    summary = models.CharField(max_length=240)
    challenge = models.TextField(blank=True)
    solution = models.TextField(blank=True)
    results = models.JSONField(default=list, blank=True, help_text='[{"label": "...", "value": "..."}]')
    technologies = models.ManyToManyField(Technology, related_name="cases", blank=True)
    accent = models.CharField(max_length=16, default="cyan", help_text="Cor de destaque do card.")
    is_featured = models.BooleanField(default=False)
    is_published = models.BooleanField(default=True)
    published_at = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ["-published_at"]
        verbose_name_plural = "case studies"
        indexes = [models.Index(fields=["is_published", "-published_at"])]

    def __str__(self) -> str:
        return self.title
