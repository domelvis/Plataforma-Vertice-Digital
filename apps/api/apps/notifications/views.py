from rest_framework import mixins, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Notification
from .serializers import NotificationSerializer


class NotificationViewSet(mixins.ListModelMixin, mixins.UpdateModelMixin, viewsets.GenericViewSet):
    """Notificações do próprio usuário. Cada um só enxerga/atualiza as suas."""

    serializer_class = NotificationSerializer
    filterset_fields = ["is_read"]
    http_method_names = ["get", "patch", "post", "head", "options"]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Notification.objects.none()
        user = getattr(self.request, "user", None)
        if not user or not getattr(user, "is_authenticated", False):
            return Notification.objects.none()
        return Notification.objects.filter(user=user)

    @action(detail=False, methods=["post"], url_path="read-all")
    def read_all(self, request):
        updated = self.get_queryset().filter(is_read=False).update(is_read=True)
        return Response({"updated": updated})
