from rest_framework.permissions import BasePermission
from .models import Membership, Workspace, TechnicalProfile


class WorkspaceAccess(BasePermission):
    """Allow object access to workspace owners and registered members."""
    def has_object_permission(self, request, view, obj):
        workspace = getattr(obj, "workspace", obj)
        return (
            workspace.owner_id == request.user.id
            or Membership.objects.filter(
                workspace=workspace, user=request.user
            ).exists()
        )


class WorkspaceWritePermission(BasePermission):
    """Owners and engineers may mutate; viewers remain read-only.

    For compare actions, every submitted profile must belong to a workspace
    the requester can access, and the requester must be a writer in each.
    """
    SAFE_METHODS = ("GET", "HEAD", "OPTIONS")

    def has_permission(self, request, view):
        if request.method in self.SAFE_METHODS:
            return True

        if getattr(view, "action", None) == "compare":
            ids = request.data.get("profile_ids", [])
            if not isinstance(ids, list) or not ids:
                return False
            try:
                clean_ids = [int(value) for value in ids]
            except (TypeError, ValueError):
                return False
            if any(value <= 0 for value in clean_ids) or len(set(clean_ids)) != len(clean_ids):
                return False
            profiles = list(
                TechnicalProfile.objects.filter(pk__in=clean_ids)
                .select_related("workspace")
            )
            if len(profiles) != len(clean_ids):
                return False
            for profile in profiles:
                workspace = profile.workspace
                if workspace.owner_id == request.user.id:
                    continue
                if not Membership.objects.filter(
                    workspace=workspace,
                    user=request.user,
                    role__in=("OWNER", "ENGINEER"),
                ).exists():
                    return False
            return True

        workspace_id = request.data.get("workspace")
        if not workspace_id and getattr(view, "kwargs", {}).get("pk"):
            try:
                obj = view.get_queryset().filter(
                    pk=view.kwargs["pk"]
                ).select_related("workspace").first()
                workspace_id = getattr(obj, "workspace_id", None)
            except Exception:
                return False

        if not workspace_id:
            return False
        try:
            workspace = Workspace.objects.filter(pk=int(workspace_id)).first()
        except (TypeError, ValueError):
            return False
        if workspace is None:
            return False
        if workspace.owner_id == request.user.id:
            return True
        return Membership.objects.filter(
            workspace=workspace,
            user=request.user,
            role__in=("OWNER", "ENGINEER"),
        ).exists()

    def has_object_permission(self, request, view, obj):
        workspace = getattr(obj, "workspace", obj)
        if workspace.owner_id == request.user.id:
            return True
        membership = Membership.objects.filter(
            workspace=workspace, user=request.user
        ).first()
        if membership is None:
            return False
        return (
            request.method in self.SAFE_METHODS
            or membership.role in ("OWNER", "ENGINEER")
        )
