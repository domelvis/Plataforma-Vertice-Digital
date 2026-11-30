from rest_framework.routers import DefaultRouter

from .views import ProjectViewSet, ProposalViewSet, TaskViewSet

router = DefaultRouter()
router.register("tasks", TaskViewSet, basename="task")
router.register("proposals", ProposalViewSet, basename="proposal")
router.register("", ProjectViewSet, basename="project")
urlpatterns = router.urls
