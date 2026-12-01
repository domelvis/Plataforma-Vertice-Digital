from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import LeadIngestView, LeadViewSet

router = DefaultRouter()
router.register("", LeadViewSet, basename="lead")

urlpatterns = [path("ingest/", LeadIngestView.as_view(), name="lead-ingest"), *router.urls]
