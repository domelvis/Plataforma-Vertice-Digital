from rest_framework import viewsets
from rest_framework.permissions import SAFE_METHODS, BasePermission

from common.permissions import IsStaffRole

from .models import Project, Proposal, Task
from .serializers import (
    ClientProjectSerializer,
    ProjectDetailSerializer,
    ProjectSerializer,
    ProposalSerializer,
    TaskSerializer,
)


class StaffOrClientReadOnly(BasePermission):
    """Equipe: tudo. Cliente (portal): somente leitura, e só dos próprios projetos (ver get_queryset)."""

    def has_permission(self, request, view) -> bool:
        user = request.user
        if not (user and user.is_authenticated):
            return False
        return user.is_staff_role or request.method in SAFE_METHODS


class ProjectViewSet(viewsets.ModelViewSet):
    permission_classes = [StaffOrClientReadOnly]
    filterset_fields = ["status", "customer"]
    search_fields = ["name", "customer__name"]

    def get_queryset(self):
        qs = Project.objects.select_related("customer").prefetch_related("tasks__assignee")
        if getattr(self, "swagger_fake_view", False):
            return qs.none()
        user = getattr(self.request, "user", None)
        if not user or not getattr(user, "is_authenticated", False):
            return qs.none()
        if getattr(user, "is_staff_role", False):
            return qs
        # Isolamento de dados: o cliente enxerga apenas projetos do seu cadastro.
        return qs.filter(customer__user=user)

    def get_serializer_class(self):
        if getattr(self, "swagger_fake_view", False):
            return ProjectSerializer
        user = getattr(self, "request", None) and getattr(self.request, "user", None)
        if not user or not getattr(user, "is_authenticated", False) or not getattr(user, "is_staff_role", False):
            return ClientProjectSerializer
        return ProjectDetailSerializer if self.action == "retrieve" else ProjectSerializer


class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    permission_classes = [IsStaffRole]
    queryset = Task.objects.select_related("assignee")
    filterset_fields = ["project", "status", "assignee"]


class ProposalViewSet(viewsets.ModelViewSet):
    serializer_class = ProposalSerializer
    permission_classes = [IsStaffRole]
    queryset = Proposal.objects.all()
    filterset_fields = ["status", "customer", "lead"]
