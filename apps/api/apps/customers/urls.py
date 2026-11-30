from rest_framework.routers import DefaultRouter

from .views import CompanyViewSet, CustomerViewSet

router = DefaultRouter()
router.register("companies", CompanyViewSet, basename="company")
router.register("customers", CustomerViewSet, basename="customer")
urlpatterns = router.urls
