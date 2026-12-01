from django.contrib import admin

from .models import AgentLog, KnowledgeDocument


@admin.register(KnowledgeDocument)
class KnowledgeDocumentAdmin(admin.ModelAdmin):
    list_display = ["title", "source", "is_indexed", "created_at"]


@admin.register(AgentLog)
class AgentLogAdmin(admin.ModelAdmin):
    list_display = ["query", "provider", "latency_ms", "created_at"]
    readonly_fields = [f.name for f in AgentLog._meta.fields]
