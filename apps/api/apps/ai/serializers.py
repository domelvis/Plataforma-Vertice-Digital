from rest_framework import serializers

from .models import KnowledgeDocument


class KnowledgeDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = KnowledgeDocument
        fields = ["id", "title", "source", "content", "is_indexed", "created_at"]
        read_only_fields = ["id", "is_indexed", "created_at"]


class QuestionSerializer(serializers.Serializer):
    query = serializers.CharField(max_length=1000)
    k = serializers.IntegerField(min_value=1, max_value=10, default=4)


class HitSerializer(serializers.Serializer):
    chunk_id = serializers.CharField()
    document_id = serializers.CharField()
    document_title = serializers.CharField()
    content = serializers.CharField()
    distance = serializers.FloatField()


class AnswerSerializer(serializers.Serializer):
    answer = serializers.CharField()
    sources = HitSerializer(many=True)
