from rest_framework import viewsets

from common.permissions import IsStaffOrReadOnly

from .models import Category, Service
from .serializers import CategorySerializer, ServiceSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsStaffOrReadOnly]
    pagination_class = None


class ServiceViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceSerializer
    permission_classes = [IsStaffOrReadOnly]
    lookup_field = "slug"
    pagination_class = None
    filterset_fields = ["category__slug"]
    search_fields = ["name", "summary"]

    def get_queryset(self):
        qs = Service.objects.select_related("category")
        user = self.request.user
        if user.is_authenticated and user.is_staff_role:
            return qs
        return qs.filter(is_active=True)
