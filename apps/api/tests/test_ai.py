import math

import pytest

from apps.ai import providers, services
from apps.ai.models import AgentLog, KnowledgeChunk, KnowledgeDocument

pytestmark = pytest.mark.django_db


def test_chunk_text_overlap_and_coverage():
    text = " ".join(f"w{i}" for i in range(300))
    chunks = services.chunk_text(text, size=100, overlap=20)
    assert len(chunks) == 4
    assert chunks[0].split()[-20:] == chunks[1].split()[:20]
    assert chunks[-1].endswith("w299")
    assert services.chunk_text("   ") == []
    with pytest.raises(ValueError):
        services.chunk_text("a b c", size=5, overlap=5)


def test_hash_embedding_is_deterministic_normalized_and_accent_insensitive():
    p = providers.HashEmbeddingProvider(384)
    a, b, c = p.embed(["Inteligência artificial", "inteligencia artificial", "futebol de várzea"])
    assert a == b
    assert math.isclose(sum(x * x for x in a), 1.0, rel_tol=1e-9)
    assert sum(x * y for x, y in zip(a, c, strict=True)) < 0.3


def test_unknown_provider_raises(settings):
    settings.AI_EMBEDDING_PROVIDER = "nope"
    with pytest.raises(providers.ProviderError):
        providers.get_embedding_provider()


def _doc(title, content):
    d = KnowledgeDocument.objects.create(title=title, content=content)
    services.index_document(d)
    return d


def test_index_is_idempotent_and_search_ranks_relevant_first():
    prazos = _doc("Prazos", "Um MVP típico leva de seis a doze semanas de desenvolvimento e entrega.")
    _doc("IA", "Construímos assistentes com RAG usando pgvector e agentes de automação.")
    n = KnowledgeChunk.objects.count()
    services.index_document(prazos)
    assert KnowledgeChunk.objects.count() == n  # reindexar não duplica
    hits = services.search("quanto tempo leva o MVP de desenvolvimento?", k=2)
    assert hits and hits[0].document_title == "Prazos"
    assert hits[0].distance <= hits[-1].distance


def test_search_filters_irrelevant_results():
    _doc("IA", "assistentes com RAG usando pgvector")
    assert services.search("zzzz qqqq xxxx") == []


def test_assistant_requires_login(api):
    assert api.post("/api/v1/ai/assistant/", {"query": "oi"}).status_code == 401


def test_assistant_answers_with_sources_and_logs(client_api, client_user):
    _doc("Prazos", "Um MVP típico leva de seis a doze semanas.")
    r = client_api.post("/api/v1/ai/assistant/", {"query": "quanto tempo leva um MVP?"})
    assert r.status_code == 200
    body = r.json()
    assert "seis a doze semanas" in body["answer"] and body["sources"][0]["document_title"] == "Prazos"
    log = AgentLog.objects.get()
    assert log.user == client_user and log.provider == "hash+extractive"


def test_assistant_no_context_does_not_invent(client_api):
    r = client_api.post("/api/v1/ai/assistant/", {"query": "xyzzy plugh"})
    assert r.status_code == 200 and "Não encontrei" in r.json()["answer"] and r.json()["sources"] == []


def test_assistant_provider_failure_returns_502(client_api, monkeypatch):
    def boom(*a, **k):
        raise providers.ProviderError("down")

    monkeypatch.setattr(services, "search", boom)
    assert client_api.post("/api/v1/ai/assistant/", {"query": "oi"}).status_code == 502


def test_document_crud_is_staff_only_and_indexes(client_api, staff_api, django_capture_on_commit_callbacks):
    body = {"title": "Doc", "content": "Conteúdo sobre integrações com WhatsApp e ERP."}
    assert client_api.post("/api/v1/ai/documents/", body).status_code == 403
    with django_capture_on_commit_callbacks(execute=True):
        r = staff_api.post("/api/v1/ai/documents/", body)
    assert r.status_code == 201
    doc = KnowledgeDocument.objects.get()
    assert doc.is_indexed and doc.chunks.count() == 1


def test_openai_compatible_answer_provider_builds_request(monkeypatch):
    captured = {}

    def fake_post(url, payload, api_key, timeout=30):
        captured.update(url=url, payload=payload, key=api_key)
        return {"choices": [{"message": {"content": "resposta"}}]}

    monkeypatch.setattr(providers, "_post_json", fake_post)
    out = providers.OpenAICompatibleAnswerProvider("http://llm/v1/", "k", "m").answer("pergunta?", ["ctx1"])
    assert out == "resposta" and captured["url"] == "http://llm/v1/chat/completions"
    assert "ctx1" in captured["payload"]["messages"][1]["content"]
