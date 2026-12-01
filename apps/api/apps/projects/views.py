from rest_framework import viewsets
from rest_framework.permissions import SAFE_METHODS, BasePermission

from common.permissions import IsAdminOrStaffReadOnly

from .models import Project, Proposal, Task
from .serializers import (
    ClientProjectSerializer,
    ProjectDetailSerializer,
    ProjectSerializer,
    ProposalSerializer,
    TaskSerializer,
)


class AdminOrStaffOrClientReadOnly(BasePermission):
    """Admin: tudo. Equipe: leitura. Cliente (portal): somente leitura dos próprios projetos."""

    def has_permission(self, request, view) -> bool:
        user = request.user
        if not (user and user.is_authenticated):
            return False
        if user.role == "admin" or getattr(user, "is_superuser", False):
            return True
        return bool(user.is_staff_role or user.role == "client") and request.method in SAFE_METHODS


class ProjectViewSet(viewsets.ModelViewSet):
    permission_classes = [AdminOrStaffOrClientReadOnly]
    filterset_fields = ["status", "customer"]
    search_fields = ["name", "customer__name"]

    def get_queryset(self):
        qs = Project.objects.select_related("customer").prefetch_related("tasks__assignee")
        if getattr(self, "swagger_fake_view", False):
            return qs.none()
        user = getattr(self.request, "user", None)
        if not user or not getattr(user, "is_authenticated", False):
            return qs.none()
        if getattr(user, "is_staff_role", False) or getattr(user, "is_superuser", False):
            return qs
        # Isolamento de dados: o cliente enxerga apenas projetos do seu cadastro.
        return qs.filter(customer__user=user)

    def get_serializer_class(self):
        if getattr(self, "swagger_fake_view", False):
            return ProjectSerializer
        user = getattr(self, "request", None) and getattr(self.request, "user", None)
        if not user or not getattr(user, "is_authenticated", False) or not (getattr(user, "is_staff_role", False) or getattr(user, "is_superuser", False)):
            return ClientProjectSerializer
        return ProjectDetailSerializer if self.action == "retrieve" else ProjectSerializer


class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    permission_classes = [IsAdminOrStaffReadOnly]
    queryset = Task.objects.select_related("assignee")
    filterset_fields = ["project", "status", "assignee"]


class ProposalViewSet(viewsets.ModelViewSet):
    serializer_class = ProposalSerializer
    permission_classes = [IsAdminOrStaffReadOnly]
    queryset = Proposal.objects.all()
    filterset_fields = ["status", "customer", "lead"]
