from datetime import timedelta

from django.db.models import Count, Sum
from django.db.models.functions import TruncDate
from django.utils import timezone
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework import serializers, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.blog.models import Post, PostStatus
from apps.customers.models import Customer
from apps.leads.models import Lead, LeadStatus
from apps.projects.models import Project, Proposal, ProposalStatus
from common.permissions import IsAdminRole, IsStaffRole

from .models import AuditLog


class OverviewView(APIView):
    """Indicadores do painel administrativo (agregações no banco, sem laço em Python)."""

    permission_classes = [IsStaffRole]

    @extend_schema(
        responses={200: OpenApiResponse(response=OpenApiTypes.OBJECT, description="Indicadores agregados do painel.")},
    )
    def get(self, request):
        since = timezone.now() - timedelta(days=29)
        leads_by_status = dict(Lead.objects.values_list("status").annotate(n=Count("id")).order_by())
        projects_by_status = dict(Project.objects.values_list("status").annotate(n=Count("id")).order_by())
        daily = (
            Lead.objects.filter(created_at__gte=since)
            .annotate(day=TruncDate("created_at"))
            .values("day")
            .annotate(n=Count("id"))
            .order_by("day")
        )
        total_leads = sum(leads_by_status.values())
        won = leads_by_status.get(LeadStatus.WON, 0)
        accepted = Proposal.objects.filter(status=ProposalStatus.ACCEPTED).aggregate(total=Sum("amount"))["total"]
        pipeline = Proposal.objects.filter(status=ProposalStatus.SENT).aggregate(total=Sum("amount"))["total"]
        return Response(
            {
                "totals": {
                    "leads": total_leads,
                    "customers": Customer.objects.count(),
                    "active_projects": Project.objects.exclude(status="done").count(),
                    "published_posts": Post.objects.filter(status=PostStatus.PUBLISHED).count(),
                },
                "conversion_rate": round(100 * won / total_leads, 1) if total_leads else 0.0,
                "revenue": {
                    "accepted_proposals": str(accepted or 0),
                    "open_pipeline": str(pipeline or 0),
                },
                "leads_by_status": leads_by_status,
                "projects_by_status": projects_by_status,
                "leads_last_30_days": [{"date": d["day"].isoformat(), "count": d["n"]} for d in daily],
            }
        )


class AuditLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = AuditLog
        fields = [
            "id",
            "created_at",
            "actor_email",
            "method",
            "path",
            "status_code",
            "ip_address",
            "user_agent",
            "payload_summary",
        ]


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    """Histórico imutável de requisições mutáveis. Acesso exclusivo ao Administrador."""

    queryset = AuditLog.objects.all()
    serializer_class = AuditLogSerializer
    permission_classes = [IsAdminRole]
    filterset_fields = ["method", "status_code", "actor_email"]
    search_fields = ["path", "actor_email", "ip_address"]
    ordering_fields = ["created_at", "status_code"]
