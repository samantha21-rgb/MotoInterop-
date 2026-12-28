
from django.contrib.auth.models import User

from rest_framework import status
from rest_framework.test import APITestCase

from api.access_models import (
    AccessAuditEvent,
    Permission,
    SecurityRole,
    RoleAssignment,
    RolePermission,
)

from api.access_models import Organisation
from api.models import Workspace


class AccessAPITests(APITestCase):

    def setUp(self):
        self.admin = User.objects.create_superuser(
            username="api_admin",
            email="api_admin@example.com",
            password="StrongPass123!"
        )

        self.actor = User.objects.create_user(
            username="api_actor",
            password="StrongPass123!"
        )

        self.target = User.objects.create_user(
            username="api_target",
            password="StrongPass123!"
        )

        self.permission = Permission.objects.create(
            code="workspace.view",
            name="View workspace",
            resource="workspace",
            action="view"
        )

        self.role = SecurityRole.objects.create(
            code="API_TEST_ROLE",
            name="API Test Role",
            scope="GLOBAL",
            is_active=True
        )

        RolePermission.objects.create(
            role=self.role,
            permission=self.permission
        )

    def test_authenticated_user_can_list_security_roles(self):
        self.client.force_authenticate(self.actor)

        response = self.client.get("/api/access/roles/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(
            any(item["code"] == "API_TEST_ROLE" for item in response.data)
        )

    def test_superuser_can_assign_global_role_through_api(self):
        self.client.force_authenticate(self.admin)

        response = self.client.post(
            "/api/access/assignments/",
            {
                "target_user_id": self.target.id,
                "role_code": self.role.code,
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        self.assertTrue(
            RoleAssignment.objects.filter(
                user=self.target,
                role=self.role
            ).exists()
        )

        self.assertTrue(
            AccessAuditEvent.objects.filter(
                action="ROLE_ASSIGNED",
                target_user=self.target
            ).exists()
        )

    def test_unauthorised_user_cannot_assign_global_role(self):
        self.client.force_authenticate(self.actor)

        response = self.client.post(
            "/api/access/assignments/",
            {
                "target_user_id": self.target.id,
                "role_code": self.role.code,
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        self.assertFalse(
            RoleAssignment.objects.filter(
                user=self.target,
                role=self.role
            ).exists()
        )

    def test_superuser_can_list_global_assignments(self):
        RoleAssignment.objects.create(
            user=self.target,
            role=self.role,
            assigned_by=self.admin
        )

        self.client.force_authenticate(self.admin)

        response = self.client.get(
            "/api/access/assignments/?scope=GLOBAL"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(
            response.data[0]["role"],
            self.role.code
        )

    def test_superuser_can_revoke_assignment_through_api(self):
        assignment = RoleAssignment.objects.create(
            user=self.target,
            role=self.role,
            assigned_by=self.admin
        )

        self.client.force_authenticate(self.admin)

        response = self.client.post(
            f"/api/access/assignments/{assignment.id}/revoke/"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        assignment.refresh_from_db()
        self.assertIsNotNone(assignment.revoked_at)

        self.assertTrue(
            AccessAuditEvent.objects.filter(
                action="ROLE_REVOKED",
                target_user=self.target
            ).exists()
        )

    def test_unauthorised_user_cannot_revoke_assignment(self):
        assignment = RoleAssignment.objects.create(
            user=self.target,
            role=self.role,
            assigned_by=self.admin
        )

        self.client.force_authenticate(self.actor)

        response = self.client.post(
            f"/api/access/assignments/{assignment.id}/revoke/"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        assignment.refresh_from_db()
        self.assertIsNone(assignment.revoked_at)
        
        
    def test_organisation_admin_can_assign_role_in_own_organisation(self):
        organisation = Organisation.objects.create(
            name="API Organisation A",
            created_by=self.admin
        )

        manage_permission = Permission.objects.create(
            code="organisation.manage_members",
            name="Manage organisation members",
            resource="organisation",
            action="manage_members"
        )

        target_role = SecurityRole.objects.create(
            code="API_ORG_MEMBER",
            name="API Organisation Member",
            scope="ORGANISATION"
        )

        RolePermission.objects.create(
            role=target_role,
            permission=self.permission
        )

        admin_role = SecurityRole.objects.create(
            code="API_ORG_ADMIN",
            name="API Organisation Administrator",
            scope="ORGANISATION"
        )

        RolePermission.objects.create(
            role=admin_role,
            permission=manage_permission
        )

        RolePermission.objects.create(
            role=admin_role,
            permission=self.permission
        )

        RoleAssignment.objects.create(
            user=self.actor,
            role=admin_role,
            organisation=organisation,
            assigned_by=self.admin
        )

        self.client.force_authenticate(self.actor)

        response = self.client.post(
            "/api/access/assignments/",
            {
                "target_user_id": self.target.id,
                "role_code": target_role.code,
                "organisation_id": organisation.id,
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        self.assertTrue(
            RoleAssignment.objects.filter(
                user=self.target,
                role=target_role,
                organisation=organisation
            ).exists()
        )

    def test_organisation_admin_cannot_assign_role_in_another_organisation(self):
        organisation_a = Organisation.objects.create(
            name="API Organisation A",
            created_by=self.admin
        )

        organisation_b = Organisation.objects.create(
            name="API Organisation B",
            created_by=self.admin
        )

        manage_permission = Permission.objects.create(
            code="organisation.manage_members",
            name="Manage organisation members",
            resource="organisation",
            action="manage_members"
        )

        target_role = SecurityRole.objects.create(
            code="API_ORG_ISOLATION_MEMBER",
            name="API Organisation Isolation Member",
            scope="ORGANISATION"
        )

        RolePermission.objects.create(
            role=target_role,
            permission=self.permission
        )

        admin_role = SecurityRole.objects.create(
            code="API_ORG_ISOLATION_ADMIN",
            name="API Organisation Isolation Administrator",
            scope="ORGANISATION"
        )

        RolePermission.objects.create(
            role=admin_role,
            permission=manage_permission
        )

        RolePermission.objects.create(
            role=admin_role,
            permission=self.permission
        )

        RoleAssignment.objects.create(
            user=self.actor,
            role=admin_role,
            organisation=organisation_a,
            assigned_by=self.admin
        )

        self.client.force_authenticate(self.actor)

        response = self.client.post(
            "/api/access/assignments/",
            {
                "target_user_id": self.target.id,
                "role_code": target_role.code,
                "organisation_id": organisation_b.id,
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        self.assertFalse(
            RoleAssignment.objects.filter(
                user=self.target,
                role=target_role,
                organisation=organisation_b
            ).exists()
        )

    def test_workspace_admin_can_assign_role_in_own_workspace(self):
        workspace = Workspace.objects.create(
            name="API Workspace A",
            owner=self.admin
        )

        manage_permission = Permission.objects.create(
            code="workspace.manage_members",
            name="Manage workspace members",
            resource="workspace",
            action="manage_members"
        )

        target_role = SecurityRole.objects.create(
            code="API_WORKSPACE_MEMBER",
            name="API Workspace Member",
            scope="WORKSPACE"
        )

        RolePermission.objects.create(
            role=target_role,
            permission=self.permission
        )

        admin_role = SecurityRole.objects.create(
            code="API_WORKSPACE_ADMIN",
            name="API Workspace Administrator",
            scope="WORKSPACE"
        )

        RolePermission.objects.create(
            role=admin_role,
            permission=manage_permission
        )

        RolePermission.objects.create(
            role=admin_role,
            permission=self.permission
        )

        RoleAssignment.objects.create(
            user=self.actor,
            role=admin_role,
            workspace=workspace,
            assigned_by=self.admin
        )

        self.client.force_authenticate(self.actor)

        response = self.client.post(
            "/api/access/assignments/",
            {
                "target_user_id": self.target.id,
                "role_code": target_role.code,
                "workspace_id": workspace.id,
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        self.assertTrue(
            RoleAssignment.objects.filter(
                user=self.target,
                role=target_role,
                workspace=workspace
            ).exists()
        )

    def test_workspace_admin_cannot_assign_role_in_another_workspace(self):
        workspace_a = Workspace.objects.create(
            name="API Workspace A",
            owner=self.admin
        )

        workspace_b = Workspace.objects.create(
            name="API Workspace B",
            owner=self.admin
        )

        manage_permission = Permission.objects.create(
            code="workspace.manage_members",
            name="Manage workspace members",
            resource="workspace",
            action="manage_members"
        )

        target_role = SecurityRole.objects.create(
            code="API_WORKSPACE_ISOLATION_MEMBER",
            name="API Workspace Isolation Member",
            scope="WORKSPACE"
        )

        RolePermission.objects.create(
            role=target_role,
            permission=self.permission
        )

        admin_role = SecurityRole.objects.create(
            code="API_WORKSPACE_ISOLATION_ADMIN",
            name="API Workspace Isolation Administrator",
            scope="WORKSPACE"
        )

        RolePermission.objects.create(
            role=admin_role,
            permission=manage_permission
        )

        RolePermission.objects.create(
            role=admin_role,
            permission=self.permission
        )

        RoleAssignment.objects.create(
            user=self.actor,
            role=admin_role,
            workspace=workspace_a,
            assigned_by=self.admin
        )

        self.client.force_authenticate(self.actor)

        response = self.client.post(
            "/api/access/assignments/",
            {
                "target_user_id": self.target.id,
                "role_code": target_role.code,
                "workspace_id": workspace_b.id,
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        self.assertFalse(
            RoleAssignment.objects.filter(
                user=self.target,
                role=target_role,
                workspace=workspace_b
            ).exists()
        )

