from rest_framework.routers import DefaultRouter

from .views import CaseStudyViewSet, TechnologyViewSet

router = DefaultRouter()
router.register("technologies", TechnologyViewSet, basename="technology")
router.register("cases", CaseStudyViewSet, basename="case")
urlpatterns = router.urls
