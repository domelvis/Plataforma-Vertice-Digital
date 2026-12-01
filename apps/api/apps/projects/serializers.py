from rest_framework import serializers

from .models import Project, Proposal, Task


class TaskSerializer(serializers.ModelSerializer):
    assignee_email = serializers.CharField(source="assignee.email", read_only=True, default=None)

    class Meta:
        model = Task
        fields = ["id", "project", "title", "description", "status", "assignee", "assignee_email", "due_date"]
        read_only_fields = ["id"]


class ProjectSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source="customer.name", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    progress = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            "id", "customer", "customer_name", "name", "description", "status", "status_display", "manager",
            "start_date", "due_date", "budget", "progress", "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def get_progress(self, obj: Project) -> int:
        # Usa tasks pré-carregadas (prefetch) — evita N+1 na listagem.
        tasks = list(obj.tasks.all())
        if not tasks:
            return 0
        return round(100 * sum(1 for t in tasks if t.status == "done") / len(tasks))


class ProjectDetailSerializer(ProjectSerializer):
    tasks = TaskSerializer(many=True, read_only=True)

    class Meta(ProjectSerializer.Meta):
        fields = ProjectSerializer.Meta.fields + ["tasks"]


class ClientProjectSerializer(ProjectDetailSerializer):
    """Visão do portal do cliente: sem orçamento interno."""

    class Meta(ProjectDetailSerializer.Meta):
        fields = [f for f in ProjectDetailSerializer.Meta.fields if f != "budget"]


class ProposalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Proposal
        fields = ["id", "lead", "customer", "project", "title", "scope", "amount", "status", "valid_until", "created_at"]
        read_only_fields = ["id", "created_at"]
