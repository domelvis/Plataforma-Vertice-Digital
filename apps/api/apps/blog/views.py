from rest_framework import viewsets

from common.permissions import IsStaffOrReadOnly

from .models import Post, PostStatus
from .serializers import PostSerializer


class PostViewSet(viewsets.ModelViewSet):
    serializer_class = PostSerializer
    permission_classes = [IsStaffOrReadOnly]
    lookup_field = "slug"
    search_fields = ["title", "excerpt", "body"]

    def get_queryset(self):
        qs = Post.objects.select_related("author")
        user = self.request.user
        if user.is_authenticated and user.is_staff_role:
            return qs
        return qs.filter(status=PostStatus.PUBLISHED)

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)
