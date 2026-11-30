from rest_framework import serializers

from .models import Lead
from .services import compute_score


class LeadCreateSerializer(serializers.ModelSerializer):
    """Entrada pública (formulário do site). Apenas campos seguros; `website` é honeypot anti-bot."""

    website = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = Lead
        fields = ["id", "name", "email", "phone", "company_name", "message", "website"]
        read_only_fields = ["id"]
        extra_kwargs = {"message": {"max_length": 5000}}

    def validate_website(self, value: str) -> str:
        if value:
            raise serializers.ValidationError("Requisição rejeitada.")
        return value

    def create(self, validated_data):
        validated_data.pop("website", None)
        validated_data["score"] = compute_score(
            email=validated_data["email"],
            phone=validated_data.get("phone", ""),
            company_name=validated_data.get("company_name", ""),
            message=validated_data.get("message", ""),
        )
        return super().create(validated_data)


class LeadSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    assigned_to_email = serializers.CharField(source="assigned_to.email", read_only=True, default=None)

    class Meta:
        model = Lead
        fields = [
            "id", "name", "email", "phone", "company_name", "message", "source", "status", "status_display",
            "score", "assigned_to", "assigned_to_email", "customer", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "score", "customer", "created_at", "updated_at"]


class IngestLeadSerializer(LeadCreateSerializer):
    """Entrada via serviços internos (Flask): permite informar a origem."""

    class Meta(LeadCreateSerializer.Meta):
        fields = LeadCreateSerializer.Meta.fields + ["source"]
