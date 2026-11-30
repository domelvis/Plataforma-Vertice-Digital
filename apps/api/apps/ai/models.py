from django.conf import settings
from django.db import models
from pgvector.django import HnswIndex, VectorField

from common.models import UUIDModel


class KnowledgeDocument(UUIDModel):
    """Documento da base de conhecimento (fonte do RAG)."""

    title = models.CharField(max_length=200)
    source = models.CharField(max_length=300, blank=True, help_text="URL, arquivo ou origem.")
    content = models.TextField()
    is_indexed = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.title


class KnowledgeChunk(UUIDModel):
    document = models.ForeignKey(KnowledgeDocument, on_delete=models.CASCADE, related_name="chunks")
    position = models.PositiveIntegerField()
    content = models.TextField()
    embedding = VectorField(dimensions=settings.AI_EMBEDDING_DIM)

    class Meta:
        ordering = ["document", "position"]
        constraints = [models.UniqueConstraint(fields=["document", "position"], name="uniq_chunk_position")]
        indexes = [
            HnswIndex(
                name="chunk_embedding_hnsw",
                fields=["embedding"],
                m=16,
                ef_construction=64,
                opclasses=["vector_cosine_ops"],
            )
        ]


class AgentLog(UUIDModel):
    """Auditoria de interações com IA: custo, latência e rastreabilidade das fontes usadas."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="ai_logs")
    kind = models.CharField(max_length=30, default="assistant")
    query = models.TextField()
    answer = models.TextField(blank=True)
    retrieved_chunk_ids = models.JSONField(default=list)
    provider = models.CharField(max_length=60)
    latency_ms = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["-created_at"]
