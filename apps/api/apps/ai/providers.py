"""Camada de abstração de provedores de IA (sem lock-in).

Dois contratos pequenos — `EmbeddingProvider` e `AnswerProvider` — e uma fábrica
configurada por variáveis de ambiente. Trocar de fornecedor = trocar variável, não código.

Provedores incluídos:
- `hash` / `extractive`: locais, determinísticos, sem custo e sem rede. Servem para
  desenvolvimento, testes e como fallback. NÃO têm a qualidade semântica de um modelo real.
- `openai_compatible`: qualquer API que siga o formato OpenAI (`/embeddings`,
  `/chat/completions`) — OpenAI, Azure OpenAI, vLLM, Ollama (`/v1`), LiteLLM etc.
"""

from __future__ import annotations

import hashlib
import json
import math
import re
import unicodedata
import urllib.request
from typing import Protocol

from django.conf import settings

_TOKEN_RE = re.compile(r"[a-z0-9]+")


class ProviderError(RuntimeError):
    pass


class EmbeddingProvider(Protocol):
    name: str

    def embed(self, texts: list[str]) -> list[list[float]]: ...


class AnswerProvider(Protocol):
    name: str

    def answer(self, question: str, contexts: list[str]) -> str: ...


def _normalize(text: str) -> str:
    text = unicodedata.normalize("NFKD", text.lower())
    return "".join(c for c in text if not unicodedata.combining(c))


class HashEmbeddingProvider:
    """Embedding por "hashing trick" (unigramas + bigramas), normalizado em L2.

    Captura sobreposição lexical (não sinonímia). Determinístico: mesma entrada, mesmo vetor.
    """

    name = "hash"

    def __init__(self, dim: int) -> None:
        self.dim = dim

    def _bucket(self, token: str) -> tuple[int, float]:
        digest = hashlib.blake2b(token.encode(), digest_size=8).digest()
        value = int.from_bytes(digest, "big")
        return value % self.dim, 1.0 if (value >> 63) & 1 else -1.0

    def embed(self, texts: list[str]) -> list[list[float]]:
        vectors: list[list[float]] = []
        for text in texts:
            tokens = _TOKEN_RE.findall(_normalize(text))
            grams = tokens + [f"{a}_{b}" for a, b in zip(tokens, tokens[1:], strict=False)]
            vec = [0.0] * self.dim
            for gram in grams:
                idx, sign = self._bucket(gram)
                vec[idx] += sign
            norm = math.sqrt(sum(v * v for v in vec)) or 1.0
            vectors.append([v / norm for v in vec])
        return vectors


def _post_json(url: str, payload: dict, api_key: str, timeout: int = 30) -> dict:
    request = urllib.request.Request(  # noqa: S310 - URL vem de configuração do operador
        url,
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {api_key}"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:  # noqa: S310
            return json.loads(response.read())
    except OSError as exc:
        raise ProviderError(f"Falha ao chamar provedor de IA: {exc}") from exc


class OpenAICompatibleEmbeddingProvider:
    name = "openai_compatible"

    def __init__(self, base_url: str, api_key: str, model: str, dim: int) -> None:
        self.base_url, self.api_key, self.model, self.dim = base_url.rstrip("/"), api_key, model, dim

    def embed(self, texts: list[str]) -> list[list[float]]:
        data = _post_json(
            f"{self.base_url}/embeddings",
            {"model": self.model, "input": texts, "dimensions": self.dim},
            self.api_key,
        )
        vectors = [item["embedding"] for item in sorted(data["data"], key=lambda i: i["index"])]
        if any(len(v) != self.dim for v in vectors):
            raise ProviderError(f"Dimensão do embedding difere da configurada ({self.dim}).")
        return vectors


class ExtractiveAnswerProvider:
    """Sem LLM: responde apenas com trechos recuperados (zero alucinação, zero custo)."""

    name = "extractive"

    def answer(self, question: str, contexts: list[str]) -> str:
        if not contexts:
            return "Não encontrei informações sobre isso na base de conhecimento."
        bullets = "\n".join(f"- {c.strip()}" for c in contexts[:3])
        return f"Com base na nossa base de conhecimento:\n{bullets}"


class OpenAICompatibleAnswerProvider:
    name = "openai_compatible"

    SYSTEM = (
        "Você é o assistente da Vértice Digital. Responda em português, de forma objetiva, "
        "usando APENAS o contexto fornecido. Se a resposta não estiver no contexto, diga que não sabe."
    )

    def __init__(self, base_url: str, api_key: str, model: str) -> None:
        self.base_url, self.api_key, self.model = base_url.rstrip("/"), api_key, model

    def answer(self, question: str, contexts: list[str]) -> str:
        context_block = "\n\n".join(f"[{i + 1}] {c}" for i, c in enumerate(contexts))
        data = _post_json(
            f"{self.base_url}/chat/completions",
            {
                "model": self.model,
                "temperature": 0.2,
                "messages": [
                    {"role": "system", "content": self.SYSTEM},
                    {"role": "user", "content": f"Contexto:\n{context_block}\n\nPergunta: {question}"},
                ],
            },
            self.api_key,
            timeout=60,
        )
        return data["choices"][0]["message"]["content"]


def get_embedding_provider() -> EmbeddingProvider:
    kind = settings.AI_EMBEDDING_PROVIDER
    if kind == "hash":
        return HashEmbeddingProvider(settings.AI_EMBEDDING_DIM)
    if kind == "openai_compatible":
        return OpenAICompatibleEmbeddingProvider(
            settings.AI_PROVIDER_BASE_URL, settings.AI_PROVIDER_API_KEY, settings.AI_EMBEDDING_MODEL,
            settings.AI_EMBEDDING_DIM,
        )
    raise ProviderError(f"AI_EMBEDDING_PROVIDER desconhecido: {kind}")


def get_answer_provider() -> AnswerProvider:
    kind = settings.AI_LLM_PROVIDER
    if kind == "extractive":
        return ExtractiveAnswerProvider()
    if kind == "openai_compatible":
        return OpenAICompatibleAnswerProvider(
            settings.AI_PROVIDER_BASE_URL, settings.AI_PROVIDER_API_KEY, settings.AI_CHAT_MODEL
        )
    raise ProviderError(f"AI_LLM_PROVIDER desconhecido: {kind}")
