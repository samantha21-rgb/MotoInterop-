
from django.db.models import Q
from django.utils import timezone

from .models import Membership
from .access_models import RoleAssignment, RolePermission


# Existing workspace permissions retained for compatibility.
LEGACY_WORKSPACE_PERMISSIONS = {
    "OWNER": {
        "workspace.view",
        "workspace.write",
        "workspace.manage_members",
        "workspace.review",
        "profile.view",
        "profile.create",
        "profile.update",
        "profile.delete",
        "profile.review_evidence",
        "analysis.view",
        "analysis.run",
        "contract.view",
        "contract.create",
        "contract.update",
        "contract.delete",
        "contract.create_revision",
        "contract.validate",
        "dataset.view",
        "dataset.upload",
        "dataset.delete",
    },

    "ENGINEER": {
        "workspace.view",
        "workspace.write",
        "profile.view",
        "profile.create",
        "profile.update",
        "profile.delete",
        "analysis.view",
        "analysis.run",
        "contract.view",
        "contract.create",
        "contract.update",
        "contract.delete",
        "contract.create_revision",
        "contract.validate",
        "dataset.view",
        "dataset.upload",
    },

    "VIEWER": {
        "workspace.view",
        "profile.view",
        "analysis.view",
        "contract.view",
        "dataset.view",
    },
}


def _active_assignments(user):
    now = timezone.now()

    return RoleAssignment.objects.filter(
        user=user,
        role__is_active=True,
        starts_at__lte=now,
        revoked_at__isnull=True,
    ).filter(
        Q(expires_at__isnull=True) | Q(expires_at__gt=now)
    )


def _scope_assignments(assignments, organisation=None, workspace=None):
    if workspace is not None:
        return assignments.filter(
            role__scope="WORKSPACE",
            workspace=workspace,
            organisation__isnull=True,
        )

    if organisation is not None:
        return assignments.filter(
            role__scope="ORGANISATION",
            organisation=organisation,
            workspace__isnull=True,
        )

    return assignments.filter(
        role__scope="GLOBAL",
        workspace__isnull=True,
        organisation__isnull=True,
    )


def _legacy_workspace_permissions(user, workspace):
    if workspace.owner_id == user.id:
        return LEGACY_WORKSPACE_PERMISSIONS["OWNER"].copy()

    membership = Membership.objects.filter(
        workspace=workspace,
        user=user,
    ).only("role").first()

    if membership is None:
        return set()

    return LEGACY_WORKSPACE_PERMISSIONS.get(
        membership.role,
        set(),
    ).copy()


def _assigned_permissions(user, organisation=None, workspace=None):
    assignments = _scope_assignments(
        _active_assignments(user),
        organisation=organisation,
        workspace=workspace,
    )

    return set(
        RolePermission.objects.filter(
            role__assignments__in=assignments,
            permission__is_active=True,
        ).values_list(
            "permission__code",
            flat=True,
        ).distinct()
    )


def get_user_permissions(user, organisation=None, workspace=None):
    if not user or not user.is_authenticated:
        return set()

    if user.is_superuser:
        return {"*"}

    permissions = _assigned_permissions(
        user,
        organisation=organisation,
        workspace=workspace,
    )

    if workspace is not None:
        permissions.update(
            _legacy_workspace_permissions(user, workspace)
        )

    return permissions


def has_permission(user, permission_code, organisation=None, workspace=None):
    permissions = get_user_permissions(
        user,
        organisation=organisation,
        workspace=workspace,
    )

    return "*" in permissions or permission_code in permissions
