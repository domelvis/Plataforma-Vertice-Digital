from django.db import transaction
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from apps.customers.serializers import CustomerSerializer
from apps.notifications.tasks import notify_new_lead
from common.permissions import HasInternalToken, IsAdminOrStaffReadOnly, IsAdminRole

from .models import Lead
from .serializers import IngestLeadSerializer, LeadCreateSerializer, LeadSerializer
from .services import convert_lead_to_customer


def _create_and_notify(serializer) -> Lead:
    lead = serializer.save()
    transaction.on_commit(lambda: notify_new_lead.delay(str(lead.id)))
    return lead


class LeadViewSet(viewsets.ModelViewSet):
    """POST é público (formulário do site, com throttle); leitura é da equipe e escrita/exclusão é exclusiva do Admin."""

    queryset = Lead.objects.select_related("assigned_to", "customer")
    filterset_fields = ["status", "source", "assigned_to"]
    search_fields = ["name", "email", "company_name"]
    ordering_fields = ["created_at", "score"]

    def get_permissions(self):
        if self.action == "create":
            return [AllowAny()]
        if self.action == "convert":
            return [IsAdminRole()]
        return [IsAdminOrStaffReadOnly()]

    def get_throttles(self):
        if self.action == "create":
            self.throttle_scope = "public_form"
            return [ScopedRateThrottle()]
        return super().get_throttles()

    def get_serializer_class(self):
        return LeadCreateSerializer if self.action == "create" else LeadSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        lead = _create_and_notify(serializer)
        # Resposta mínima: nunca devolve dados internos (score, status) ao público.
        return Response({"id": str(lead.id), "detail": "Recebemos sua mensagem."}, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"])
    def convert(self, request, pk=None):
        """Converte o lead em cliente (exclusivo do Administrador)."""
        customer = convert_lead_to_customer(self.get_object())
        return Response(CustomerSerializer(customer).data, status=status.HTTP_201_CREATED)


class LeadIngestView(APIView):
    """Endpoint serviço-a-serviço (ex.: Flask recebendo webhook do WhatsApp)."""

    permission_classes = [HasInternalToken]
    authentication_classes: list = []
    throttle_classes: list = []

    @extend_schema(
        request=IngestLeadSerializer,
        responses={201: OpenApiResponse(response=OpenApiTypes.OBJECT, description="Lead criado com sucesso.")},
    )
    def post(self, request):
        serializer = IngestLeadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        lead = _create_and_notify(serializer)
        return Response({"id": str(lead.id)}, status=status.HTTP_201_CREATED)
