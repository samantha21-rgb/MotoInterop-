from datetime import timedelta

from django.contrib.auth.models import User
from django.test import TestCase
from django.utils import timezone

from api.models import Workspace, Membership
from api.access_models import (
    Organisation,
    OrganisationMembership,
    SecurityRole,
    Permission,
    RolePermission,
    RoleAssignment,
)
from api.access_control import has_permission, get_user_permissions


class AccessControlTests(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="rbac_user",
            password="StrongPass123!"
        )

        self.admin = User.objects.create_superuser(
            username="rbac_admin",
            email="admin@example.com",
            password="StrongPass123!"
        )

        self.workspace = Workspace.objects.create(
            name="RBAC Workspace",
            owner=self.user
        )

        self.organisation = Organisation.objects.create(
            name="RBAC Organisation",
            created_by=self.user
        )

        self.permission = Permission.objects.create(
            code="workspace.view",
            name="View workspace",
            resource="workspace",
            action="view"
        )

        self.global_role = SecurityRole.objects.create(
            code="GLOBAL_TEST",
            name="Global test role",
            scope="GLOBAL"
        )

        self.organisation_role = SecurityRole.objects.create(
            code="ORG_TEST",
            name="Organisation test role",
            scope="ORGANISATION"
        )

        self.workspace_role = SecurityRole.objects.create(
            code="WORKSPACE_TEST",
            name="Workspace test role",
            scope="WORKSPACE"
        )

        RolePermission.objects.create(
            role=self.global_role,
            permission=self.permission
        )

        RolePermission.objects.create(
            role=self.organisation_role,
            permission=self.permission
        )

        RolePermission.objects.create(
            role=self.workspace_role,
            permission=self.permission
        )

    def test_unauthenticated_user_denied(self):
        self.assertFalse(
            has_permission(
                None,
                "workspace.view"
            )
        )

    def test_global_role_permission_granted(self):
        RoleAssignment.objects.create(
            user=self.user,
            role=self.global_role,
            assigned_by=self.admin
        )

        self.assertTrue(
            has_permission(
                self.user,
                "workspace.view"
            )
        )

    def test_organisation_permission_is_scoped(self):
        RoleAssignment.objects.create(
            user=self.user,
            role=self.organisation_role,
            organisation=self.organisation,
            assigned_by=self.admin
        )

        self.assertTrue(
            has_permission(
                self.user,
                "workspace.view",
                organisation=self.organisation
            )
        )

        self.assertFalse(
            has_permission(
                self.user,
                "workspace.view"
            )
        )

    def test_workspace_permission_is_scoped(self):
        RoleAssignment.objects.create(
            user=self.user,
            role=self.workspace_role,
            workspace=self.workspace,
            assigned_by=self.admin
        )

        self.assertTrue(
            has_permission(
                self.user,
                "workspace.view",
                workspace=self.workspace
            )
        )

        self.assertFalse(
            has_permission(
                self.user,
                "workspace.view"
            )
        )

    def test_expired_assignment_is_denied(self):
        RoleAssignment.objects.create(
            user=self.user,
            role=self.global_role,
            assigned_by=self.admin,
            starts_at=timezone.now() - timedelta(days=2),
            expires_at=timezone.now() - timedelta(days=1)
        )

        self.assertFalse(
            has_permission(
                self.user,
                "workspace.view"
            )
        )

    def test_revoked_assignment_is_denied(self):
        RoleAssignment.objects.create(
            user=self.user,
            role=self.global_role,
            assigned_by=self.admin,
            revoked_at=timezone.now()
        )

        self.assertFalse(
            has_permission(
                self.user,
                "workspace.view"
            )
        )

    def test_superuser_has_global_access(self):
        self.assertTrue(
            has_permission(
                self.admin,
                "workspace.view"
            )
        )

    def test_get_user_permissions(self):
        RoleAssignment.objects.create(
            user=self.user,
            role=self.global_role,
            assigned_by=self.admin
        )

        permissions = get_user_permissions(self.user)

        self.assertIn("workspace.view", permissions)

    def test_superuser_gets_wildcard_permission(self):
        permissions = get_user_permissions(self.admin)

        self.assertEqual(permissions, {"*"})

    def test_legacy_workspace_owner_permissions(self):
        self.assertTrue(
            has_permission(
                self.user,
                "profile.create",
                workspace=self.workspace
            )
        )

        self.assertTrue(
            has_permission(
                self.user,
                "workspace.manage_members",
                workspace=self.workspace
            )
        )

    def test_legacy_engineer_permissions(self):
        engineer = User.objects.create_user(
            username="legacy_engineer",
            password="StrongPass123!"
        )

        Membership.objects.create(
            workspace=self.workspace,
            user=engineer,
            role="ENGINEER"
        )

        self.assertTrue(
            has_permission(
                engineer,
                "profile.create",
                workspace=self.workspace
            )
        )

        self.assertFalse(
            has_permission(
                engineer,
                "profile.review_evidence",
                workspace=self.workspace
            )
        )

        self.assertFalse(
            has_permission(
                engineer,
                "workspace.manage_members",
                workspace=self.workspace
            )
        )

    def test_legacy_viewer_permissions(self):
        viewer = User.objects.create_user(
            username="legacy_viewer",
            password="StrongPass123!"
        )

        Membership.objects.create(
            workspace=self.workspace,
            user=viewer,
            role="VIEWER"
        )

        self.assertTrue(
            has_permission(
                viewer,
                "profile.view",
                workspace=self.workspace
            )
        )

        self.assertFalse(
            has_permission(
                viewer,
                "profile.create",
                workspace=self.workspace
            )
        )

    def test_legacy_membership_does_not_grant_other_workspace_access(self):
        engineer = User.objects.create_user(
            username="isolated_engineer",
            password="StrongPass123!"
        )

        Membership.objects.create(
            workspace=self.workspace,
            user=engineer,
            role="ENGINEER"
        )

        another_workspace = Workspace.objects.create(
            name="Another workspace",
            owner=self.admin
        )

        self.assertFalse(
            has_permission(
                engineer,
                "profile.create",
                workspace=another_workspace
            )
        )

    def test_organisation_role_cannot_access_another_organisation(self):
        another_org = Organisation.objects.create(
            name="Another Organisation",
            created_by=self.admin
        )

        RoleAssignment.objects.create(
            user=self.user,
            role=self.organisation_role,
            organisation=self.organisation,
            assigned_by=self.admin
        )

        self.assertTrue(
            has_permission(
                self.user,
                "workspace.view",
                organisation=self.organisation
            )
        )

        self.assertFalse(
            has_permission(
                self.user,
                "workspace.view",
                organisation=another_org
            )
        )

    def test_organisation_role_does_not_grant_global_permission(self):
        RoleAssignment.objects.create(
            user=self.user,
            role=self.organisation_role,
            organisation=self.organisation,
            assigned_by=self.admin
        )

        self.assertFalse(
            has_permission(
                self.user,
                "workspace.view"
            )
        )

    def test_organisation_role_does_not_grant_workspace_permission(self):
        organisation_user = User.objects.create_user(
            username="organisation_only_user",
            password="StrongPass123!"
        )

        RoleAssignment.objects.create(
            user=organisation_user,
            role=self.organisation_role,
            organisation=self.organisation,
            assigned_by=self.admin
        )

        self.assertFalse(
            has_permission(
                organisation_user,
                "workspace.view",
                workspace=self.workspace
            )
        )

    def test_organisation_membership_is_unique_per_user(self):
        OrganisationMembership.objects.create(
            organisation=self.organisation,
            user=self.user,
            role="ADMIN"
        )

        from django.db import IntegrityError, transaction

        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                OrganisationMembership.objects.create(
                    organisation=self.organisation,
                    user=self.user,
                    role="MEMBER"
                )