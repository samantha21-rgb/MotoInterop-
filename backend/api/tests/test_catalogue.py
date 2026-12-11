from django.contrib.auth.models import User
from rest_framework.test import APITestCase
from rest_framework import status
from api.models import Workspace, TechnicalProfile, ProfileEvidence

class ComponentCatalogueTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="catalogue_tester", password="StrongPass123!")
        self.workspace = Workspace.objects.create(name="Test workspace", owner=self.user)
        self.client.force_authenticate(self.user)
        self.vehicle = TechnicalProfile.objects.create(
            workspace=self.workspace, name="Test e-motorcycle", component_type="VEHICLE",
            manufacturer="Example Motors", model_code="EM-01", specifications={"nominal_voltage_v": 72},
            created_by=self.user,
        )
        self.battery = TechnicalProfile.objects.create(
            workspace=self.workspace, name="Test battery", component_type="BATTERY",
            manufacturer="Example Energy", model_code="BP-72", specifications={"voltage_min_v": 60},
            created_by=self.user,
        )

    def test_catalogue_search_filters(self):
        response = self.client.get("/api/profiles/?q=Example&type=VEHICLE")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["id"], self.vehicle.id)

    def test_compare_profiles_returns_union_of_fields(self):
        response = self.client.post("/api/profiles/compare/", {"profile_ids": [self.vehicle.id, self.battery.id]}, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        fields = {item["field"] for item in response.data["fields"]}
        self.assertEqual(fields, {"nominal_voltage_v", "voltage_min_v"})

    def test_evidence_is_attached_to_profile_and_unreviewed_by_default(self):
        response = self.client.post(f"/api/profiles/{self.vehicle.id}/evidence/", {
            "source_title": "Manufacturer technical sheet", "evidence_type": "MANUFACTURER",
            "field_path": "nominal_voltage_v", "value": 72, "unit": "V",
        }, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        evidence = ProfileEvidence.objects.get(profile=self.vehicle)
        self.assertEqual(evidence.review_state, "UNREVIEWED")
        self.assertEqual(evidence.value, 72)

    def test_compare_rejects_profiles_outside_accessible_workspaces(self):
        other = User.objects.create_user(username="other", password="StrongPass123!")
        other_ws = Workspace.objects.create(name="Private", owner=other)
        foreign = TechnicalProfile.objects.create(workspace=other_ws, name="Private battery", component_type="BATTERY")
        response = self.client.post("/api/profiles/compare/", {"profile_ids": [self.vehicle.id, foreign.id]}, format="json")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
