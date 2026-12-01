from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import AuditLogViewSet, OverviewView

router = DefaultRouter()
router.register("audit-logs", AuditLogViewSet, basename="audit-log")

urlpatterns = [
    path("overview/", OverviewView.as_view(), name="analytics-overview"),
    path("", include(router.urls)),
]
