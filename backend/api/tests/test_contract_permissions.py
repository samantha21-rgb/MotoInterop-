
from unittest.mock import patch

from django.contrib.auth.models import User
from rest_framework.test import APITestCase
from rest_framework import status

from api.models import (
    Workspace,
    Membership,
    TechnicalProfile,
    InterfaceContract,
)


class ContractPermissionTests(APITestCase):

    def setUp(self):
        self.owner = User.objects.create_user(
            username="contract_owner",
            password="StrongPass123!"
        )

        self.engineer = User.objects.create_user(
            username="contract_engineer",
            password="StrongPass123!"
        )

        self.viewer = User.objects.create_user(
            username="contract_viewer",
            password="StrongPass123!"
        )

        self.outsider = User.objects.create_user(
            username="contract_outsider",
            password="StrongPass123!"
        )

        self.workspace = Workspace.objects.create(
            name="Contract Testing Workspace",
            owner=self.owner
        )

        Membership.objects.create(
            workspace=self.workspace,
            user=self.engineer,
            role="ENGINEER"
        )

        Membership.objects.create(
            workspace=self.workspace,
            user=self.viewer,
            role="VIEWER"
        )

        self.other_workspace = Workspace.objects.create(
            name="Other Workspace",
            owner=self.outsider
        )

        self.vehicle = TechnicalProfile.objects.create(
            workspace=self.workspace,
            name="Test Electric Motorcycle",
            component_type="VEHICLE",
            status="ACTIVE",
            created_by=self.owner
        )

        self.battery = TechnicalProfile.objects.create(
            workspace=self.workspace,
            name="Test Battery",
            component_type="BATTERY",
            status="ACTIVE",
            created_by=self.owner
        )

        self.station = TechnicalProfile.objects.create(
            workspace=self.workspace,
            name="Test Swap Station",
            component_type="STATION",
            status="ACTIVE",
            created_by=self.owner
        )

        self.contract = InterfaceContract.objects.create(
            workspace=self.workspace,
            name="Test Mobility Contract",
            vehicle=self.vehicle,
            battery=self.battery,
            station=self.station,
            created_by=self.owner
        )

        self.url = (
            f"/api/contracts/{self.contract.id}/validate/"
        )

    @patch(
        "api.views.run_compatibility",
        return_value={
            "outcome": "SCREENING_PASS",
            "passed": 5,
            "failed": 0,
            "unknown": 0,
        }
    )
    def test_workspace_owner_can_validate_contract(self, mock_run):
        self.client.force_authenticate(self.owner)

        response = self.client.post(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        mock_run.assert_called_once()

    @patch(
        "api.views.run_compatibility",
        return_value={
            "outcome": "SCREENING_PASS",
            "passed": 5,
            "failed": 0,
            "unknown": 0,
        }
    )
    def test_workspace_engineer_can_validate_contract(self, mock_run):
        self.client.force_authenticate(self.engineer)

        response = self.client.post(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        mock_run.assert_called_once()

    @patch("api.views.run_compatibility")
    def test_workspace_viewer_cannot_validate_contract(self, mock_run):
        self.client.force_authenticate(self.viewer)

        response = self.client.post(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

        mock_run.assert_not_called()

    @patch("api.views.run_compatibility")
    def test_other_workspace_user_cannot_validate_contract(self, mock_run):
        self.client.force_authenticate(self.outsider)

        response = self.client.post(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

        mock_run.assert_not_called()
