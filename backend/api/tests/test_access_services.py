from api.access_models import Organisation
from datetime import timedelta

from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.test import TestCase
from django.utils import timezone

from rest_framework.exceptions import PermissionDenied

from api.access_models import (
    AccessAuditEvent,
    Permission,
    SecurityRole,
    RoleAssignment,
    RolePermission,
)
from api.access_services import assign_role, revoke_role
from api.models import Workspace


class AccessServiceTests(TestCase):

    def setUp(self):
        self.admin = User.objects.create_superuser(
            username="service_admin",
            email="service_admin@example.com",
            password="StrongPass123!"
        )

        self.actor = User.objects.create_user(
            username="service_actor",
            password="StrongPass123!"
        )

        self.target = User.objects.create_user(
            username="service_target",
            password="StrongPass123!"
        )

        self.workspace = Workspace.objects.create(
            name="Service Test Workspace",
            owner=self.admin
        )

        self.manage_permission = Permission.objects.create(
            code="platform.manage_roles",
            name="Manage platform roles",
            resource="platform",
            action="manage_roles"
        )

        self.view_permission = Permission.objects.create(
            code="workspace.view",
            name="View workspace",
            resource="workspace",
            action="view"
        )

        self.manage_users_permission = Permission.objects.create(
            code="platform.manage_users",
            name="Manage platform users",
            resource="platform",
            action="manage_users"
        )

        self.target_role = SecurityRole.objects.create(
            code="SERVICE_TEST_ROLE",
            name="Service test role",
            scope="GLOBAL",
            is_active=True
        )

        RolePermission.objects.create(
            role=self.target_role,
            permission=self.view_permission
        )

    def test_superuser_can_assign_global_role(self):
        assignment = assign_role(
            actor=self.admin,
            target_user=self.target,
            role=self.target_role
        )

        self.assertIsNotNone(assignment.pk)
        self.assertEqual(assignment.assigned_by, self.admin)

    def test_assignment_creates_audit_event(self):
        assignment = assign_role(
            actor=self.admin,
            target_user=self.target,
            role=self.target_role
        )

        event = AccessAuditEvent.objects.get(
            action="ROLE_ASSIGNED",
            target_user=self.target
        )

        self.assertEqual(event.actor, self.admin)
        self.assertEqual(
            event.details["assignment_id"],
            assignment.pk
        )
        self.assertEqual(
            event.details["role_code"],
            self.target_role.code
        )

    def test_unauthorised_user_cannot_assign_global_role(self):
        with self.assertRaises(PermissionDenied):
            assign_role(
                actor=self.actor,
                target_user=self.target,
                role=self.target_role
            )

        self.assertFalse(
            RoleAssignment.objects.filter(
                user=self.target
            ).exists()
        )

    def test_role_assignment_prevents_privilege_escalation(self):
        manager_role = SecurityRole.objects.create(
            code="LIMITED_ROLE_MANAGER",
            name="Limited Role Manager",
            scope="GLOBAL"
        )

        RolePermission.objects.create(
            role=manager_role,
            permission=self.manage_permission
        )

        RoleAssignment.objects.create(
            user=self.actor,
            role=manager_role,
            assigned_by=self.admin
        )

        excessive_role = SecurityRole.objects.create(
            code="EXCESSIVE_ROLE",
            name="Excessive Role",
            scope="GLOBAL"
        )

        RolePermission.objects.create(
            role=excessive_role,
            permission=self.manage_users_permission
        )

        with self.assertRaises(PermissionDenied):
            assign_role(
                actor=self.actor,
                target_user=self.target,
                role=excessive_role
            )

    def test_duplicate_active_assignment_is_rejected(self):
        assign_role(
            actor=self.admin,
            target_user=self.target,
            role=self.target_role
        )

        with self.assertRaises(ValidationError):
            assign_role(
                actor=self.admin,
                target_user=self.target,
                role=self.target_role
            )

    def test_revocation_records_audit_event(self):
        assignment = assign_role(
            actor=self.admin,
            target_user=self.target,
            role=self.target_role
        )

        revoke_role(
            actor=self.admin,
            assignment=assignment
        )

        assignment.refresh_from_db()

        self.assertIsNotNone(assignment.revoked_at)

        self.assertTrue(
            AccessAuditEvent.objects.filter(
                action="ROLE_REVOKED",
                target_user=self.target,
                actor=self.admin
            ).exists()
        )

    def test_revoked_assignment_cannot_be_revoked_again(self):
        assignment = assign_role(
            actor=self.admin,
            target_user=self.target,
            role=self.target_role
        )

        revoke_role(self.admin, assignment)

        with self.assertRaises(ValidationError):
            revoke_role(self.admin, assignment)

    def test_role_assignment_supports_expiry(self):
        starts_at = timezone.now()
        expires_at = starts_at + timedelta(days=30)

        assignment = assign_role(
            actor=self.admin,
            target_user=self.target,
            role=self.target_role,
            starts_at=starts_at,
            expires_at=expires_at
        )

        self.assertEqual(assignment.expires_at, expires_at)

    def test_invalid_expiry_is_rejected(self):
        starts_at = timezone.now()
        expires_at = starts_at - timedelta(days=1)

        with self.assertRaises(ValidationError):
            assign_role(
                actor=self.admin,
                target_user=self.target,
                role=self.target_role,
                starts_at=starts_at,
                expires_at=expires_at
            )

    def test_inactive_role_cannot_be_assigned(self):
        self.target_role.is_active = False
        self.target_role.save()

        with self.assertRaises(ValidationError):
            assign_role(
                actor=self.admin,
                target_user=self.target,
                role=self.target_role
            )

    def test_organisation_admin_can_assign_role_within_organisation(self):
        organisation = Organisation.objects.create(
            name="Service Organisation",
            created_by=self.admin
        )

        manage_org_permission = Permission.objects.create(
            code="organisation.manage_members",
            name="Manage organisation members",
            resource="organisation",
            action="manage_members"
        )

        manager_role = SecurityRole.objects.create(
            code="ORG_SERVICE_MANAGER",
            name="Organisation Service Manager",
            scope="ORGANISATION"
        )

        RolePermission.objects.create(
            role=manager_role,
            permission=self.view_permission
        )

        actor_role = SecurityRole.objects.create(
            code="ORG_SERVICE_ADMIN",
            name="Organisation Service Administrator",
            scope="ORGANISATION"
        )

        RolePermission.objects.create(
            role=actor_role,
            permission=manage_org_permission
        )

        RolePermission.objects.create(
            role=actor_role,
            permission=self.view_permission
        )

        RoleAssignment.objects.create(
            user=self.actor,
            role=actor_role,
            organisation=organisation,
            assigned_by=self.admin
        )

        assignment = assign_role(
            actor=self.actor,
            target_user=self.target,
            role=manager_role,
            organisation=organisation
        )

        self.assertEqual(assignment.organisation, organisation)
        self.assertEqual(assignment.assigned_by, self.actor)

    def test_organisation_admin_cannot_assign_role_in_another_organisation(self):
        organisation_a = Organisation.objects.create(
            name="Organisation A",
            created_by=self.admin
        )

        organisation_b = Organisation.objects.create(
            name="Organisation B",
            created_by=self.admin
        )

        manage_org_permission = Permission.objects.create(
            code="organisation.manage_members",
            name="Manage organisation members",
            resource="organisation",
            action="manage_members"
        )

        manager_role = SecurityRole.objects.create(
            code="ORG_ISOLATION_MANAGER",
            name="Organisation Isolation Manager",
            scope="ORGANISATION"
        )

        RolePermission.objects.create(
            role=manager_role,
            permission=self.view_permission
        )

        actor_role = SecurityRole.objects.create(
            code="ORG_ISOLATION_ADMIN",
            name="Organisation Isolation Administrator",
            scope="ORGANISATION"
        )

        RolePermission.objects.create(
            role=actor_role,
            permission=manage_org_permission
        )

        RolePermission.objects.create(
            role=actor_role,
            permission=self.view_permission
        )

        RoleAssignment.objects.create(
            user=self.actor,
            role=actor_role,
            organisation=organisation_a,
            assigned_by=self.admin
        )

        with self.assertRaises(PermissionDenied):
            assign_role(
                actor=self.actor,
                target_user=self.target,
                role=manager_role,
                organisation=organisation_b
            )

    def test_workspace_admin_can_assign_role_within_workspace(self):
        manage_permission = Permission.objects.create(
            code="workspace.manage_members",
            name="Manage workspace members",
            resource="workspace",
            action="manage_members"
        )

        workspace_role = SecurityRole.objects.create(
            code="WORKSPACE_SERVICE_MANAGER",
            name="Workspace Service Manager",
            scope="WORKSPACE"
        )

        RolePermission.objects.create(
            role=workspace_role,
            permission=self.view_permission
        )

        admin_role = SecurityRole.objects.create(
            code="WORKSPACE_SERVICE_ADMIN",
            name="Workspace Service Administrator",
            scope="WORKSPACE"
        )

        RolePermission.objects.create(
            role=admin_role,
            permission=manage_permission
        )

        RolePermission.objects.create(
            role=admin_role,
            permission=self.view_permission
        )

        RoleAssignment.objects.create(
            user=self.actor,
            role=admin_role,
            workspace=self.workspace,
            assigned_by=self.admin
        )

        assignment = assign_role(
            actor=self.actor,
            target_user=self.target,
            role=workspace_role,
            workspace=self.workspace
        )

        self.assertEqual(assignment.workspace, self.workspace)
        self.assertEqual(assignment.assigned_by, self.actor)

    def test_workspace_admin_cannot_assign_role_in_another_workspace(self):
        another_workspace = Workspace.objects.create(
            name="Another Workspace",
            owner=self.admin
        )

        manage_permission = Permission.objects.create(
            code="workspace.manage_members",
            name="Manage workspace members",
            resource="workspace",
            action="manage_members"
        )

        workspace_role = SecurityRole.objects.create(
            code="WORKSPACE_ISOLATION_MANAGER",
            name="Workspace Isolation Manager",
            scope="WORKSPACE"
        )

        RolePermission.objects.create(
            role=workspace_role,
            permission=self.view_permission
        )

        admin_role = SecurityRole.objects.create(
            code="WORKSPACE_ISOLATION_ADMIN",
            name="Workspace Isolation Administrator",
            scope="WORKSPACE"
        )

        RolePermission.objects.create(
            role=admin_role,
            permission=manage_permission
        )

        RolePermission.objects.create(
            role=admin_role,
            permission=self.view_permission
        )

        RoleAssignment.objects.create(
            user=self.actor,
            role=admin_role,
            workspace=self.workspace,
            assigned_by=self.admin
        )

        with self.assertRaises(PermissionDenied):
            assign_role(
                actor=self.actor,
                target_user=self.target,
                role=workspace_role,
                workspace=another_workspace
            )
