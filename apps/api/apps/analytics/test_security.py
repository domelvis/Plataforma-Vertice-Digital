from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from apps.analytics.models import AuditLog

User = get_user_model()


class SecurityAndAuditTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            email="admin_test@vertice.local",
            password="StrongPassword123!",
            role="admin",
            is_staff=True,
        )
        self.staff = User.objects.create_user(
            email="staff_test@vertice.local",
            password="StrongPassword123!",
            role="staff",
            is_staff=True,
        )
        self.client_user = User.objects.create_user(
            email="client_test@vertice.local",
            password="StrongPassword123!",
            role="client",
        )

    def test_health_endpoint(self):
        res = self.client.get("/api/health/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json(), {"status": "ok"})

    def test_client_cannot_access_audit_logs_or_customers(self):
        self.client.force_authenticate(user=self.client_user)
        res_audit = self.client.get("/api/v1/analytics/audit-logs/")
        self.assertIn(res_audit.status_code, (401, 403))

        res_customers = self.client.get("/api/v1/crm/customers/")
        self.assertIn(res_customers.status_code, (401, 403))

    def test_staff_cannot_mutate_leads_or_access_audit_logs(self):
        self.client.force_authenticate(user=self.staff)
        res_audit = self.client.get("/api/v1/analytics/audit-logs/")
        self.assertIn(res_audit.status_code, (401, 403))

        res_delete = self.client.delete("/api/v1/leads/00000000-0000-0000-0000-000000000000/")
        self.assertIn(res_delete.status_code, (401, 403))

    def test_admin_can_access_audit_logs_and_mutations_are_audited(self):
        self.client.force_authenticate(user=self.admin)
        res_lead = self.client.post(
            "/api/v1/leads/",
            {
                "name": "Lead Teste Auditoria",
                "email": "lead.auditoria@vertice.local",
                "company": "Vértice Demo",
                "source": "website",
                "message": "Teste automatizado de criação e auditoria.",
            },
            format="json",
        )
        self.assertIn(res_lead.status_code, (200, 201))
        self.assertTrue(AuditLog.objects.filter(path__contains="/api/v1/leads/").exists())

        res_audit = self.client.get("/api/v1/analytics/audit-logs/")
        self.assertEqual(res_audit.status_code, 200)
