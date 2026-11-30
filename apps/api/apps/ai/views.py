from dataclasses import asdict

from django.db import transaction
from drf_spectacular.utils import extend_schema
from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from common.permissions import IsStaffRole

from . import services
from .models import KnowledgeDocument
from .providers import ProviderError
from .serializers import AnswerSerializer, KnowledgeDocumentSerializer, QuestionSerializer
from .tasks import index_document_task


class KnowledgeDocumentViewSet(viewsets.ModelViewSet):
    queryset = KnowledgeDocument.objects.all()
    serializer_class = KnowledgeDocumentSerializer
    permission_classes = [IsStaffRole]
    search_fields = ["title", "content"]

    def _schedule_index(self, document: KnowledgeDocument) -> None:
        transaction.on_commit(lambda: index_document_task.delay(str(document.id)))

    def perform_create(self, serializer):
        self._schedule_index(serializer.save())

    def perform_update(self, serializer):
        document = serializer.save(is_indexed=False)
        self._schedule_index(document)


class AssistantView(APIView):
    """RAG: pergunta -> recuperação vetorial (pgvector) -> resposta com fontes. Requer login."""

    @extend_schema(request=QuestionSerializer, responses=AnswerSerializer)
    def post(self, request):
        serializer = QuestionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            answer, hits = services.ask(serializer.validated_data["query"], user=request.user,
                                        k=serializer.validated_data["k"])
        except ProviderError:
            return Response({"error": {"status": 502, "detail": "Provedor de IA indisponível."}}, status=502)
        return Response({"answer": answer, "sources": [asdict(h) for h in hits]})
