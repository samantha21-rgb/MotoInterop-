from django.db.models import Q
from django.core.exceptions import ValidationError
from django.db import transaction
from django.utils import timezone

from rest_framework.exceptions import PermissionDenied

from .access_control import get_user_permissions, has_permission
from .access_models import (
    AccessAuditEvent,
    RoleAssignment,
    RolePermission,
)


SCOPE_MANAGEMENT_PERMISSIONS = {
    "GLOBAL": "platform.manage_roles",
    "ORGANISATION": "organisation.manage_members",
    "WORKSPACE": "workspace.manage_members",
}


def _scope_resource(role, organisation=None, workspace=None):
    if role.scope == "GLOBAL":
        return "GLOBAL", "platform"

    if role.scope == "ORGANISATION":
        if organisation is None:
            raise ValidationError("An organisation is required.")
        return "ORGANISATION", f"organisation:{organisation.pk}"

    if role.scope == "WORKSPACE":
        if workspace is None:
            raise ValidationError("A workspace is required.")
        return "WORKSPACE", f"workspace:{workspace.pk}"

    raise ValidationError("Unsupported role scope.")


def _authorise_role_management(
    actor,
    role,
    organisation=None,
    workspace=None,
):
    if not actor or not actor.is_authenticated:
        raise PermissionDenied("Authentication is required.")

    scope_permission = SCOPE_MANAGEMENT_PERMISSIONS.get(role.scope)

    if not scope_permission:
        raise ValidationError("Invalid security-role scope.")

    if role.scope == "GLOBAL":
        if organisation is not None or workspace is not None:
            raise ValidationError(
                "Global roles cannot have an organisation or workspace."
            )

    elif role.scope == "ORGANISATION":
        if organisation is None or workspace is not None:
            raise ValidationError(
                "Organisation roles require an organisation only."
            )

        if not organisation.is_active:
            raise ValidationError("The organisation is inactive.")

    elif role.scope == "WORKSPACE":
        if workspace is None or organisation is not None:
            raise ValidationError(
                "Workspace roles require a workspace only."
            )

    if not has_permission(
        actor,
        scope_permission,
        organisation=organisation,
        workspace=workspace,
    ):
        raise PermissionDenied(
            "You cannot manage roles within this scope."
        )

    actor_permissions = get_user_permissions(
        actor,
        organisation=organisation,
        workspace=workspace,
    )

    if "*" not in actor_permissions:
        role_permissions = set(
            RolePermission.objects.filter(
                role=role,
                permission__is_active=True,
            ).values_list(
                "permission__code",
                flat=True,
            )
        )

        if not role_permissions.issubset(actor_permissions):
            raise PermissionDenied(
                "You cannot assign a role with permissions "
                "exceeding your own authority."
            )


@transaction.atomic
def assign_role(
    actor,
    target_user,
    role,
    organisation=None,
    workspace=None,
    starts_at=None,
    expires_at=None,
    ip_address=None,
):
    if not role.is_active:
        raise ValidationError("Cannot assign an inactive security role.")

    if not target_user.is_active:
        raise ValidationError("Cannot assign a role to an inactive user.")

    if actor.pk == target_user.pk:
        raise PermissionDenied(
            "You cannot assign a security role to yourself."
        )

    _authorise_role_management(
        actor,
        role,
        organisation=organisation,
        workspace=workspace,
    )

    starts_at = starts_at or timezone.now()

    if expires_at and expires_at <= starts_at:
        raise ValidationError(
            "Role expiry must be later than its start time."
        )

    existing = RoleAssignment.objects.filter(
        user=target_user,
        role=role,
        organisation=organisation,
        workspace=workspace,
        revoked_at__isnull=True,
    ).filter(
        Q(expires_at__isnull=True)
        | Q(expires_at__gt=timezone.now())
    ).exists()

    if existing:
        raise ValidationError(
            "This user already has an active assignment for this role."
        )

    assignment = RoleAssignment(
        user=target_user,
        role=role,
        organisation=organisation,
        workspace=workspace,
        assigned_by=actor,
        starts_at=starts_at,
        expires_at=expires_at,
    )

    assignment.save()

    scope, resource = _scope_resource(
        role,
        organisation=organisation,
        workspace=workspace,
    )

    AccessAuditEvent.objects.create(
        actor=actor,
        target_user=target_user,
        action="ROLE_ASSIGNED",
        scope=scope,
        resource=resource,
        ip_address=ip_address,
        details={
            "assignment_id": assignment.pk,
            "role_code": role.code,
            "starts_at": starts_at.isoformat(),
            "expires_at": (
                expires_at.isoformat() if expires_at else None
            ),
        },
    )

    return assignment


@transaction.atomic
def revoke_role(actor, assignment, ip_address=None):
    if assignment.revoked_at is not None:
        raise ValidationError("This role assignment has already been revoked.")

    role = assignment.role

    _authorise_role_management(
        actor,
        role,
        organisation=assignment.organisation,
        workspace=assignment.workspace,
    )

    assignment.revoked_at = timezone.now()
    assignment.save(update_fields=["revoked_at"])

    scope, resource = _scope_resource(
        role,
        organisation=assignment.organisation,
        workspace=assignment.workspace,
    )

    AccessAuditEvent.objects.create(
        actor=actor,
        target_user=assignment.user,
        action="ROLE_REVOKED",
        scope=scope,
        resource=resource,
        ip_address=ip_address,
        details={
            "assignment_id": assignment.pk,
            "role_code": role.code,
        },
    )

    return assignment
