from rest_framework import serializers

from .models import CaseStudy, Technology


class TechnologySerializer(serializers.ModelSerializer):
    class Meta:
        model = Technology
        fields = ["id", "name", "slug"]
        read_only_fields = ["id"]


class CaseStudySerializer(serializers.ModelSerializer):
    technologies = TechnologySerializer(many=True, read_only=True)
    technology_ids = serializers.PrimaryKeyRelatedField(
        queryset=Technology.objects.all(), many=True, write_only=True, source="technologies", required=False
    )

    class Meta:
        model = CaseStudy
        fields = [
            "id", "title", "slug", "client_name", "industry", "summary", "challenge", "solution",
            "results", "technologies", "technology_ids", "accent", "is_featured", "is_published",
            "published_at",
        ]
        read_only_fields = ["id"]
