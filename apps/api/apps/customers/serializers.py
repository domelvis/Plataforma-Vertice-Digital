from rest_framework import serializers

from .models import Company, Customer


class CompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = ["id", "name", "website", "industry", "created_at"]
        read_only_fields = ["id", "created_at"]


class CustomerSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(source="company.name", read_only=True, default=None)

    class Meta:
        model = Customer
        fields = ["id", "user", "company", "company_name", "name", "email", "phone", "notes", "created_at"]
        read_only_fields = ["id", "created_at"]
