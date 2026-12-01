from rest_framework import viewsets

from common.permissions import IsStaffOrReadOnly

from .models import Page
from .serializers import PageSerializer


class PageViewSet(viewsets.ModelViewSet):
    serializer_class = PageSerializer
    permission_classes = [IsStaffOrReadOnly]
    lookup_field = "slug"
    pagination_class = None

    def get_queryset(self):
        qs = Page.objects.all()
        user = self.request.user
        if user.is_authenticated and user.is_staff_role:
            return qs
        return qs.filter(is_published=True)
