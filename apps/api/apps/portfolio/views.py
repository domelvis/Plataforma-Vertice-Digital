from rest_framework import viewsets

from common.permissions import IsStaffOrReadOnly

from .models import CaseStudy, Technology
from .serializers import CaseStudySerializer, TechnologySerializer


class TechnologyViewSet(viewsets.ModelViewSet):
    queryset = Technology.objects.all()
    serializer_class = TechnologySerializer
    permission_classes = [IsStaffOrReadOnly]
    pagination_class = None


class CaseStudyViewSet(viewsets.ModelViewSet):
    serializer_class = CaseStudySerializer
    permission_classes = [IsStaffOrReadOnly]
    lookup_field = "slug"
    filterset_fields = ["is_featured", "technologies__slug"]
    search_fields = ["title", "summary", "client_name"]

    def get_queryset(self):
        qs = CaseStudy.objects.prefetch_related("technologies")
        user = self.request.user
        if user.is_authenticated and user.is_staff_role:
            return qs
        return qs.filter(is_published=True)
