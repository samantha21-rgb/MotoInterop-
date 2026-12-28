
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError as DjangoValidationError
from django.shortcuts import get_object_or_404

from rest_framework import serializers, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import PermissionDenied

from .models import Workspace
from .access_models import (
    Organisation,
    SecurityRole,
    RoleAssignment,
)
from .access_control import has_permission
from .access_services import assign_role, revoke_role


User = get_user_model()


class RoleAssignmentInputSerializer(serializers.Serializer):
    target_user_id = serializers.IntegerField(min_value=1)
    role_code = serializers.CharField(max_length=60)

    organisation_id = serializers.IntegerField(
        min_value=1,
        required=False,
        allow_null=True,
    )

    workspace_id = serializers.IntegerField(
        min_value=1,
        required=False,
        allow_null=True,
    )

    starts_at = serializers.DateTimeField(
        required=False,
        allow_null=True,
    )

    expires_at = serializers.DateTimeField(
        required=False,
        allow_null=True,
    )


def assignment_data(assignment):
    return {
        "id": assignment.id,
        "user_id": assignment.user_id,
        "username": assignment.user.username,
        "role": assignment.role.code,
        "role_name": assignment.role.name,
        "scope": assignment.role.scope,
        "organisation_id": assignment.organisation_id,
        "workspace_id": assignment.workspace_id,
        "assigned_by_id": assignment.assigned_by_id,
        "assigned_at": assignment.assigned_at,
        "starts_at": assignment.starts_at,
        "expires_at": assignment.expires_at,
        "revoked_at": assignment.revoked_at,
        "is_effective": assignment.is_effective,
    }


class SecurityRoleListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        roles = (
            SecurityRole.objects
            .filter(is_active=True)
            .prefetch_related(
                "role_permissions__permission"
            )
            .order_by("scope", "name")
        )

        data = []

        for role in roles:
            permissions = [
                item.permission.code
                for item in role.role_permissions.all()
                if item.permission.is_active
            ]

            data.append({
                "id": role.id,
                "code": role.code,
                "name": role.name,
                "description": role.description,
                "scope": role.scope,
                "is_system": role.is_system,
                "permissions": permissions,
            })

        return Response(data)


class RoleAssignmentListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def _resolve_scope(self, request):
        scope = str(
            request.query_params.get("scope", "")
        ).upper()

        if scope == "GLOBAL":
            if request.query_params.get("organisation_id") or request.query_params.get("workspace_id"):
                raise serializers.ValidationError(
                    "Global scope cannot have organisation or workspace IDs."
                )

            return scope, None, None

        if scope == "ORGANISATION":
            organisation_id = request.query_params.get(
                "organisation_id"
            )

            if not organisation_id or request.query_params.get("workspace_id"):
                raise serializers.ValidationError(
                    "Organisation scope requires only organisation_id."
                )

            organisation = get_object_or_404(
                Organisation,
                pk=organisation_id,
            )

            return scope, organisation, None

        if scope == "WORKSPACE":
            workspace_id = request.query_params.get(
                "workspace_id"
            )

            if not workspace_id or request.query_params.get("organisation_id"):
                raise serializers.ValidationError(
                    "Workspace scope requires only workspace_id."
                )

            workspace = get_object_or_404(
                Workspace,
                pk=workspace_id,
            )

            return scope, None, workspace

        raise serializers.ValidationError(
            "Scope must be GLOBAL, ORGANISATION or WORKSPACE."
        )

    def _check_scope_permission(
        self,
        request,
        scope,
        organisation=None,
        workspace=None,
    ):
        permission_codes = {
            "GLOBAL": "platform.manage_roles",
            "ORGANISATION": "organisation.manage_members",
            "WORKSPACE": "workspace.manage_members",
        }

        allowed = has_permission(
            request.user,
            permission_codes[scope],
            organisation=organisation,
            workspace=workspace,
        )

        if not allowed:
            raise PermissionDenied(
                "You cannot manage role assignments in this scope."
            )

    def get(self, request):
        try:
            scope, organisation, workspace = self._resolve_scope(
                request
            )
        except serializers.ValidationError as exc:
            return Response(
                {"detail": exc.detail},
                status=status.HTTP_400_BAD_REQUEST,
            )

        self._check_scope_permission(
            request,
            scope,
            organisation,
            workspace,
        )

        queryset = RoleAssignment.objects.filter(
            role__scope=scope,
            revoked_at__isnull=True,
        ).select_related(
            "user",
            "role",
            "assigned_by",
        )

        if scope == "ORGANISATION":
            queryset = queryset.filter(
                organisation=organisation,
                workspace__isnull=True,
            )

        elif scope == "WORKSPACE":
            queryset = queryset.filter(
                workspace=workspace,
                organisation__isnull=True,
            )

        else:
            queryset = queryset.filter(
                organisation__isnull=True,
                workspace__isnull=True,
            )

        return Response([
            assignment_data(item)
            for item in queryset.order_by("-assigned_at")
        ])

    def post(self, request):
        serializer = RoleAssignmentInputSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)
        values = serializer.validated_data

        target_user = get_object_or_404(
            User,
            pk=values["target_user_id"],
        )

        role = get_object_or_404(
            SecurityRole,
            code=values["role_code"],
            is_active=True,
        )

        organisation = None
        workspace = None

        if values.get("organisation_id"):
            organisation = get_object_or_404(
                Organisation,
                pk=values["organisation_id"],
            )

        if values.get("workspace_id"):
            workspace = get_object_or_404(
                Workspace,
                pk=values["workspace_id"],
            )

        try:
            assignment = assign_role(
                actor=request.user,
                target_user=target_user,
                role=role,
                organisation=organisation,
                workspace=workspace,
                starts_at=values.get("starts_at"),
                expires_at=values.get("expires_at"),
                ip_address=request.META.get("REMOTE_ADDR"),
            )

        except DjangoValidationError as exc:
            return Response(
                {"detail": exc.messages},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            assignment_data(assignment),
            status=status.HTTP_201_CREATED,
        )


class RoleAssignmentRevokeView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, assignment_id):
        assignment = get_object_or_404(
            RoleAssignment.objects.select_related(
                "user",
                "role",
                "organisation",
                "workspace",
            ),
            pk=assignment_id,
        )

        try:
            assignment = revoke_role(
                actor=request.user,
                assignment=assignment,
                ip_address=request.META.get("REMOTE_ADDR"),
            )

        except DjangoValidationError as exc:
            return Response(
                {"detail": exc.messages},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response({
            "detail": "Role assignment revoked successfully.",
            "assignment": assignment_data(assignment),
        })
