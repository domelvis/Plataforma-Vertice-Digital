"""Pipeline RAG: chunking -> embedding -> pgvector -> recuperação -> resposta."""

from __future__ import annotations

import time
from dataclasses import dataclass

from django.db import transaction
from pgvector.django import CosineDistance

from .models import AgentLog, KnowledgeChunk, KnowledgeDocument
from .providers import get_answer_provider, get_embedding_provider

CHUNK_WORDS = 120
CHUNK_OVERLAP = 20
# Distância de cosseno máxima aceita (0 = idêntico, 2 = oposto). Evita devolver ruído.
MAX_DISTANCE = 0.95


def chunk_text(text: str, size: int = CHUNK_WORDS, overlap: int = CHUNK_OVERLAP) -> list[str]:
    """Janela deslizante por palavras, com sobreposição para não cortar o contexto."""
    if overlap >= size:
        raise ValueError("overlap deve ser menor que size")
    words = text.split()
    if not words:
        return []
    chunks, step = [], size - overlap
    for start in range(0, len(words), step):
        chunks.append(" ".join(words[start : start + size]))
        if start + size >= len(words):
            break
    return chunks


@transaction.atomic
def index_document(document: KnowledgeDocument) -> int:
    """(Re)indexa um documento. Idempotente: substitui os chunks anteriores."""
    chunks = chunk_text(document.content)
    document.chunks.all().delete()
    if chunks:
        vectors = get_embedding_provider().embed(chunks)
        KnowledgeChunk.objects.bulk_create(
            [
                KnowledgeChunk(document=document, position=i, content=text, embedding=vec)
                for i, (text, vec) in enumerate(zip(chunks, vectors, strict=True))
            ]
        )
    document.is_indexed = True
    document.save(update_fields=["is_indexed", "updated_at"])
    return len(chunks)


@dataclass
class Hit:
    chunk_id: str
    document_id: str
    document_title: str
    content: str
    distance: float


def search(query: str, k: int = 4) -> list[Hit]:
    vector = get_embedding_provider().embed([query])[0]
    rows = (
        KnowledgeChunk.objects.select_related("document")
        .annotate(distance=CosineDistance("embedding", vector))
        .filter(distance__lte=MAX_DISTANCE)
        .order_by("distance")[:k]
    )
    return [
        Hit(str(r.id), str(r.document_id), r.document.title, r.content, float(r.distance)) for r in rows
    ]


def ask(query: str, user=None, k: int = 4) -> tuple[str, list[Hit]]:
    """RAG completo, com registro de auditoria."""
    started = time.perf_counter()
    hits = search(query, k=k)
    provider = get_answer_provider()
    answer = provider.answer(query, [h.content for h in hits])
    AgentLog.objects.create(
        user=user if getattr(user, "is_authenticated", False) else None,
        query=query,
        answer=answer,
        retrieved_chunk_ids=[h.chunk_id for h in hits],
        provider=f"{get_embedding_provider().name}+{provider.name}",
        latency_ms=int((time.perf_counter() - started) * 1000),
    )
    return answer, hits
