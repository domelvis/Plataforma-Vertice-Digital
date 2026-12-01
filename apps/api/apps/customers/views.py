from rest_framework import viewsets

from common.permissions import IsAdminOrStaffReadOnly

from .models import Company, Customer
from .serializers import CompanySerializer, CustomerSerializer


class CompanyViewSet(viewsets.ModelViewSet):
    queryset = Company.objects.all()
    serializer_class = CompanySerializer
    permission_classes = [IsAdminOrStaffReadOnly]
    search_fields = ["name", "industry"]


class CustomerViewSet(viewsets.ModelViewSet):
    queryset = Customer.objects.select_related("company")
    serializer_class = CustomerSerializer
    permission_classes = [IsAdminOrStaffReadOnly]
    search_fields = ["name", "email", "company__name"]
    filterset_fields = ["company"]
