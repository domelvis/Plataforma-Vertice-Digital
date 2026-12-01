from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import AssistantView, KnowledgeDocumentViewSet

router = DefaultRouter()
router.register("documents", KnowledgeDocumentViewSet, basename="knowledge-document")

urlpatterns = [path("assistant/", AssistantView.as_view(), name="ai-assistant"), *router.urls]
