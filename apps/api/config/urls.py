from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView


def health(_request):
    return JsonResponse({"status": "ok"})


api_v1 = [
    path("auth/", include("apps.accounts.urls")),
    path("content/", include("apps.content.urls")),
    path("services/", include("apps.services_catalog.urls")),
    path("portfolio/", include("apps.portfolio.urls")),
    path("blog/", include("apps.blog.urls")),
    path("leads/", include("apps.leads.urls")),
    path("crm/", include("apps.customers.urls")),
    path("projects/", include("apps.projects.urls")),
    path("notifications/", include("apps.notifications.urls")),
    path("analytics/", include("apps.analytics.urls")),
    path("ai/", include("apps.ai.urls")),
]

urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("health/", health),
    path("api/health/", health),
    path("api/v1/", include(api_v1)),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
]
