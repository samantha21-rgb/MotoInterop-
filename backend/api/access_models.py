from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import Q
from django.utils import timezone


class Organisation(models.Model):
    name = models.CharField(max_length=180)
    legal_name = models.CharField(max_length=220, blank=True)
    registration_number = models.CharField(
        max_length=100,
        blank=True,
        null=True,
    )
    description = models.TextField(blank=True)

    is_verified = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="created_organisations",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["registration_number"],
                condition=(
                    Q(registration_number__isnull=False)
                    & ~Q(registration_number="")
                ),
                name="unique_nonempty_org_registration",
            )
        ]


class OrganisationMembership(models.Model):
    ROLE_CHOICES = [
        ("OWNER", "Owner"),
        ("ADMIN", "Administrator"),
        ("MANAGER", "Manager"),
        ("MEMBER", "Member"),
        ("AUDITOR", "Auditor"),
    ]

    organisation = models.ForeignKey(
        Organisation,
        on_delete=models.CASCADE,
        related_name="memberships",
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="organisation_memberships",
    )

    role = models.CharField(max_length=12, choices=ROLE_CHOICES)

    is_active = models.BooleanField(default=True)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["organisation", "user"],
                name="unique_organisation_membership",
            )
        ]

    def __str__(self):
        return f"{self.user} - {self.organisation} ({self.role})"


class SecurityRole(models.Model):
    SCOPE_CHOICES = [
        ("GLOBAL", "Global"),
        ("ORGANISATION", "Organisation"),
        ("WORKSPACE", "Workspace"),
    ]

    code = models.CharField(max_length=60, unique=True)
    name = models.CharField(max_length=120)
    description = models.TextField(blank=True)

    scope = models.CharField(max_length=20, choices=SCOPE_CHOICES)

    is_system = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.scope})"


class Permission(models.Model):
    code = models.CharField(max_length=120, unique=True)
    name = models.CharField(max_length=150)
    description = models.TextField(blank=True)

    resource = models.CharField(max_length=80)
    action = models.CharField(max_length=40)

    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.code


class RolePermission(models.Model):
    role = models.ForeignKey(
        SecurityRole,
        on_delete=models.CASCADE,
        related_name="role_permissions",
    )

    permission = models.ForeignKey(
        Permission,
        on_delete=models.CASCADE,
        related_name="role_permissions",
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["role", "permission"],
                name="unique_role_permission",
            )
        ]

    def __str__(self):
        return f"{self.role.code} -> {self.permission.code}"


class RoleAssignment(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="security_role_assignments",
    )

    role = models.ForeignKey(
        SecurityRole,
        on_delete=models.PROTECT,
        related_name="assignments",
    )

    organisation = models.ForeignKey(
        Organisation,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="security_assignments",
    )

    workspace = models.ForeignKey(
        "api.Workspace",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="security_assignments",
    )

    assigned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="security_assignments_made",
    )

    assigned_at = models.DateTimeField(auto_now_add=True)
    starts_at = models.DateTimeField(default=timezone.now)
    expires_at = models.DateTimeField(null=True, blank=True)
    revoked_at = models.DateTimeField(null=True, blank=True)

    def clean(self):
        super().clean()

        if self.role_id:
            if self.role.scope == "GLOBAL":
                if self.organisation_id or self.workspace_id:
                    raise ValidationError(
                        "Global roles cannot have an organisation or workspace."
                    )

            elif self.role.scope == "ORGANISATION":
                if not self.organisation_id or self.workspace_id:
                    raise ValidationError(
                        "Organisation roles require an organisation only."
                    )

            elif self.role.scope == "WORKSPACE":
                if not self.workspace_id or self.organisation_id:
                    raise ValidationError(
                        "Workspace roles require a workspace only."
                    )

        if self.expires_at and self.starts_at:
            if self.expires_at <= self.starts_at:
                raise ValidationError(
                    "Role expiry must be later than its start time."
                )

    @property
    def is_effective(self):
        now = timezone.now()

        return (
            self.revoked_at is None
            and self.starts_at <= now
            and (self.expires_at is None or self.expires_at > now)
        )

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.user} - {self.role.code}"


class AccessAuditEvent(models.Model):
    ACTION_CHOICES = [
        ("ROLE_ASSIGNED", "Role assigned"),
        ("ROLE_REVOKED", "Role revoked"),
        ("ROLE_UPDATED", "Role updated"),
        ("PERMISSION_GRANTED", "Permission granted"),
        ("PERMISSION_REVOKED", "Permission revoked"),
        ("ACCESS_DENIED", "Access denied"),
    ]

    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="access_events_performed",
    )

    target_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="access_events_received",
    )

    action = models.CharField(max_length=30, choices=ACTION_CHOICES)
    scope = models.CharField(max_length=20, blank=True)
    resource = models.CharField(max_length=120, blank=True)

    details = models.JSONField(default=dict, blank=True)

    ip_address = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.action} - {self.created_at}"