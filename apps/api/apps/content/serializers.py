from rest_framework import serializers

from .models import Page


class PageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Page
        fields = ["id", "slug", "title", "body", "seo_title", "seo_description", "is_published", "updated_at"]
        read_only_fields = ["id", "updated_at"]
