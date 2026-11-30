from rest_framework import serializers

from .models import Post


class PostSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()
    reading_minutes = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = [
            "id", "title", "slug", "excerpt", "body", "tags", "status", "published_at", "author", "author_name",
            "seo_title", "seo_description", "reading_minutes",
        ]
        read_only_fields = ["id", "author", "published_at"]

    def get_author_name(self, obj: Post) -> str:
        if not obj.author:
            return "Vértice Digital"
        return obj.author.full_name or obj.author.email.split("@")[0]

    def get_reading_minutes(self, obj: Post) -> int:
        return max(1, round(len(obj.body.split()) / 200))
