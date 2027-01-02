
import uuid

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models


# ============================================================
# REFERENCE GENERATORS
# ============================================================

def ref(prefix):
    return f"{prefix}-{uuid.uuid4().hex[:10].upper()}"


def tip_ref():
    return ref("TIP")


def mil_ref():
    return ref("MIL")


def mic_ref():
    return ref("MIC")


def psim_ref():
    return ref("PSIM")


# ============================================================
# WORKSPACE
# ============================================================

class Workspace(models.Model):
    name = models.CharField(max_length=140)

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="owned_workspaces",
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


# ============================================================
# WORKSPACE MEMBERSHIP
# ============================================================

class Membership(models.Model):
    ROLE_CHOICES = [
        ("OWNER", "Owner"),
        ("ENGINEER", "Engineer"),
        ("VIEWER", "Viewer"),
    ]

    workspace = models.ForeignKey(
        Workspace,
        on_delete=models.CASCADE,
        related_name="memberships",
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="workspace_memberships",
    )

    role = models.CharField(
        max_length=12,
        choices=ROLE_CHOICES,
        default="ENGINEER",
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["workspace", "user"],
                name="unique_workspace_membership",
            )
        ]

    def clean(self):
        super().clean()

        if not self.workspace_id or not self.user_id:
            return

        is_workspace_owner = (
            self.workspace.owner_id == self.user_id
        )

        if is_workspace_owner and self.role != "OWNER":
            raise ValidationError({
                "role": "The workspace owner must have the OWNER role."
            })

        if not is_workspace_owner and self.role == "OWNER":
            raise ValidationError({
                "role": "Only the workspace owner can have the OWNER role."
            })

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.user} - {self.workspace} ({self.role})"


# ============================================================
# TECHNICAL COMPONENT PROFILES
# ============================================================

class TechnicalProfile(models.Model):
    TYPES = [
        ("VEHICLE", "Electric motorcycle"),
        ("BATTERY", "Battery pack"),
        ("STATION", "Swap/charging station"),
    ]

    STATUS = [
        ("DRAFT", "Draft"),
        ("ACTIVE", "Active"),
        ("ARCHIVED", "Archived"),
    ]

    reference = models.CharField(
        max_length=32,
        unique=True,
        default=tip_ref,
    )

    workspace = models.ForeignKey(
        Workspace,
        on_delete=models.CASCADE,
        related_name="profiles",
    )

    name = models.CharField(max_length=160)

    component_type = models.CharField(
        max_length=12,
        choices=TYPES,
    )

    manufacturer = models.CharField(max_length=120, blank=True)
    model_code = models.CharField(max_length=120, blank=True)
    version = models.CharField(max_length=40, default="1.0")

    status = models.CharField(
        max_length=10,
        choices=STATUS,
        default="ACTIVE",
    )

    specifications = models.JSONField(default=dict, blank=True)

    image_url = models.URLField(blank=True)
    source_name = models.CharField(max_length=180, blank=True)
    source_url = models.URLField(blank=True)

    evidence_level = models.CharField(
        max_length=40,
        default="UNVERIFIED",
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]

    def clean(self):
        super().clean()

        if not isinstance(self.specifications, dict):
            raise ValidationError({
                "specifications": "Specifications must be a JSON object."
            })

        valid_types = {item[0] for item in self.TYPES}
        if self.component_type not in valid_types:
            raise ValidationError({
                "component_type": "Invalid component type."
            })

        valid_statuses = {item[0] for item in self.STATUS}
        if self.status not in valid_statuses:
            raise ValidationError({
                "status": "Invalid profile status."
            })

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} ({self.component_type})"


# ============================================================
# COMPATIBILITY ANALYSIS
# ============================================================

class AnalysisRun(models.Model):
    OUTCOMES = [
        ("SCREENING_PASS", "Screening pass"),
        ("SCREENING_FAIL", "Screening fail"),
        ("REVIEW_REQUIRED", "Review required"),
    ]

    reference = models.CharField(
        max_length=32,
        unique=True,
        default=mil_ref,
    )

    workspace = models.ForeignKey(
        Workspace,
        on_delete=models.CASCADE,
        related_name="analyses",
    )

    vehicle = models.ForeignKey(
        TechnicalProfile,
        on_delete=models.PROTECT,
        related_name="vehicle_runs",
    )

    battery = models.ForeignKey(
        TechnicalProfile,
        on_delete=models.PROTECT,
        related_name="battery_runs",
    )

    station = models.ForeignKey(
        TechnicalProfile,
        on_delete=models.PROTECT,
        related_name="station_runs",
    )

    outcome = models.CharField(
        max_length=20,
        choices=OUTCOMES,
    )

    passed = models.PositiveIntegerField(default=0)
    failed = models.PositiveIntegerField(default=0)
    unknown = models.PositiveIntegerField(default=0)

    result_snapshot = models.JSONField(default=dict)

    performed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def clean(self):
        super().clean()

        errors = {}

        components = {
            "vehicle": (self.vehicle, "VEHICLE"),
            "battery": (self.battery, "BATTERY"),
            "station": (self.station, "STATION"),
        }

        for field, (profile, expected_type) in components.items():
            if profile is None:
                continue

            if (
                self.workspace_id
                and profile.workspace_id != self.workspace_id
            ):
                errors[field] = (
                    "The component must belong to the analysis workspace."
                )

            if profile.component_type != expected_type:
                errors[field] = (
                    f"The selected profile must be a {expected_type}."
                )

        if errors:
            raise ValidationError(errors)

        if not isinstance(self.result_snapshot, dict):
            raise ValidationError({
                "result_snapshot": "The result snapshot must be a JSON object."
            })

        if self.outcome not in dict(self.OUTCOMES):
            raise ValidationError({
                "outcome": "Invalid analysis outcome."
            })

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)

    def __str__(self):
        return self.reference


# ============================================================
# INTERFACE CONTRACTS
# ============================================================

class InterfaceContract(models.Model):
    STATUSES = [
        ("DRAFT", "Draft"),
        ("ACTIVE", "Active"),
        ("ARCHIVED", "Archived"),
    ]

    reference = models.CharField(
        max_length=32,
        unique=True,
        default=mic_ref,
    )

    workspace = models.ForeignKey(
        Workspace,
        on_delete=models.CASCADE,
        related_name="contracts",
    )

    name = models.CharField(max_length=160)
    description = models.TextField(blank=True)

    vehicle = models.ForeignKey(
        TechnicalProfile,
        on_delete=models.PROTECT,
        related_name="contracts_as_vehicle",
    )

    battery = models.ForeignKey(
        TechnicalProfile,
        on_delete=models.PROTECT,
        related_name="contracts_as_battery",
    )

    station = models.ForeignKey(
        TechnicalProfile,
        on_delete=models.PROTECT,
        related_name="contracts_as_station",
    )

    status = models.CharField(
        max_length=10,
        choices=STATUSES,
        default="DRAFT",
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]

    def clean(self):
        super().clean()

        errors = {}

        components = {
            "vehicle": (self.vehicle, "VEHICLE"),
            "battery": (self.battery, "BATTERY"),
            "station": (self.station, "STATION"),
        }

        for field, (profile, expected_type) in components.items():
            if profile is None:
                continue

            if (
                self.workspace_id
                and profile.workspace_id != self.workspace_id
            ):
                errors[field] = (
                    "The component must belong to the contract workspace."
                )

            if profile.component_type != expected_type:
                errors[field] = (
                    f"The selected profile must be a {expected_type}."
                )

        if errors:
            raise ValidationError(errors)

        if self.status not in dict(self.STATUSES):
            raise ValidationError({
                "status": "Invalid contract status."
            })

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.reference} - {self.name}"


# ============================================================
# INTERFACE CONTRACT REVISIONS
# ============================================================

class InterfaceContractRevision(models.Model):
    contract = models.ForeignKey(
        InterfaceContract,
        on_delete=models.CASCADE,
        related_name="revisions",
    )

    version = models.PositiveIntegerField()

    requirements = models.JSONField(default=dict)
    profile_snapshot = models.JSONField(default=dict)

    notes = models.TextField(blank=True)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["contract", "version"],
                name="unique_contract_revision_version",
            )
        ]

        ordering = ["-version"]

    def clean(self):
        super().clean()

        if not isinstance(self.requirements, dict):
            raise ValidationError({
                "requirements": "Requirements must be a JSON object."
            })

        if not isinstance(self.profile_snapshot, dict):
            raise ValidationError({
                "profile_snapshot": (
                    "Profile snapshot must be a JSON object."
                )
            })

        if self.version < 1:
            raise ValidationError({
                "version": "Revision version must be at least 1."
            })

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.contract.reference} - Revision {self.version}"


# ============================================================
# DATASET IMPORTS
# ============================================================

class DatasetImport(models.Model):
    workspace = models.ForeignKey(
        Workspace,
        on_delete=models.CASCADE,
        related_name="dataset_imports",
    )

    filename = models.CharField(max_length=255)

    row_count = models.PositiveIntegerField(default=0)
    column_names = models.JSONField(default=list)

    status = models.CharField(
        max_length=30,
        default="UPLOADED",
    )

    notes = models.TextField(blank=True)

    source_url = models.URLField(blank=True)
    licence = models.CharField(max_length=180, blank=True)

    retrieved_on = models.DateField(null=True, blank=True)

    file_sha256 = models.CharField(max_length=64, blank=True)

    raw_file = models.FileField(
        upload_to="datasets/%Y/%m/",
        null=True,
        blank=True,
    )

    sample_rows = models.JSONField(default=list)
    quality_report = models.JSONField(default=dict)

    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def clean(self):
        super().clean()

        if not isinstance(self.column_names, list):
            raise ValidationError({
                "column_names": "Column names must be a list."
            })

        if not isinstance(self.sample_rows, list):
            raise ValidationError({
                "sample_rows": "Sample rows must be a list."
            })

        if not isinstance(self.quality_report, dict):
            raise ValidationError({
                "quality_report": "Quality report must be a JSON object."
            })

        if self.file_sha256 and len(self.file_sha256) != 64:
            raise ValidationError({
                "file_sha256": "Expected a SHA-256 digest."
            })

    def __str__(self):
        return self.filename


# ============================================================
# PROTOCOL SIMULATIONS
# ============================================================

class ProtocolSimulation(models.Model):
    reference = models.CharField(
        max_length=32,
        unique=True,
        default=psim_ref,
    )

    workspace = models.ForeignKey(
        Workspace,
        on_delete=models.CASCADE,
        related_name="simulations",
    )

    name = models.CharField(max_length=160)

    protocol = models.CharField(
        max_length=80,
        default="CAN_DEMO_V1",
    )

    input_frame = models.JSONField(default=dict)
    output_frames = models.JSONField(default=list)

    outcome = models.CharField(
        max_length=24,
        default="SIMULATED",
    )

    findings = models.JSONField(default=list)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def clean(self):
        super().clean()

        if not isinstance(self.input_frame, dict):
            raise ValidationError({
                "input_frame": "Input frame must be a JSON object."
            })

        if not isinstance(self.output_frames, list):
            raise ValidationError({
                "output_frames": "Output frames must be a list."
            })

        if not isinstance(self.findings, list):
            raise ValidationError({
                "findings": "Findings must be a list."
            })

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.reference} - {self.name}"


# ============================================================
# COMPLIANCE EVIDENCE
# ============================================================

class ComplianceEvidence(models.Model):
    STATUS = [
        ("NOT_ASSESSED", "Not assessed"),
        ("EVIDENCE_REQUIRED", "Evidence required"),
        ("UNDER_REVIEW", "Under review"),
        ("SUPPORTED", "Evidence recorded"),
        ("GAP", "Gap identified"),
    ]

    APPLICABILITY = [
        ("TO_BE_CONFIRMED", "To be confirmed"),
        ("APPLIES", "Applies"),
        ("DOES_NOT_APPLY", "Does not apply"),
        ("PARTIALLY_APPLIES", "Partially applies"),
    ]

    workspace = models.ForeignKey(
        Workspace,
        on_delete=models.CASCADE,
        related_name="compliance_evidence",
    )

    framework = models.CharField(max_length=120)
    requirement_code = models.CharField(max_length=80)
    requirement_title = models.CharField(max_length=200)

    applicability = models.CharField(
        max_length=30,
        choices=APPLICABILITY,
        default="TO_BE_CONFIRMED",
    )

    status = models.CharField(
        max_length=24,
        choices=STATUS,
        default="NOT_ASSESSED",
    )

    description = models.TextField(blank=True)
    source_url = models.URLField(blank=True)

    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_compliance_evidence",
    )

    reviewed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def clean(self):
        super().clean()

        if self.status not in dict(self.STATUS):
            raise ValidationError({
                "status": "Invalid compliance evidence status."
            })

        if self.applicability not in dict(self.APPLICABILITY):
            raise ValidationError({
                "applicability": "Invalid applicability classification."
            })

        if bool(self.reviewed_by_id) != bool(self.reviewed_at):
            raise ValidationError({
                "reviewed_at": (
                    "Reviewer and review timestamp must be recorded together."
                )
            })

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.framework} - {self.requirement_code}"


# ============================================================
# PROFILE EVIDENCE AND PROVENANCE
# ============================================================

class ProfileEvidence(models.Model):
    EVIDENCE_TYPES = [
        ("MANUFACTURER", "Manufacturer publication"),
        ("DATASET", "Dataset"),
        ("REGULATOR", "Regulator / government"),
        ("LAB", "Laboratory measurement"),
        ("USER", "User supplied"),
        ("SYNTHETIC", "Synthetic demonstration"),
    ]

    REVIEW_STATES = [
        ("UNREVIEWED", "Unreviewed"),
        ("REVIEWED", "Reviewed"),
        ("CONFLICTED", "Conflicting evidence"),
        ("REJECTED", "Rejected"),
    ]

    profile = models.ForeignKey(
        TechnicalProfile,
        on_delete=models.CASCADE,
        related_name="evidence_records",
    )

    field_path = models.CharField(
        max_length=180,
        blank=True,
        help_text="JSON specification path, e.g. voltage_min_v",
    )

    value = models.JSONField(null=True, blank=True)
    unit = models.CharField(max_length=40, blank=True)

    evidence_type = models.CharField(
        max_length=16,
        choices=EVIDENCE_TYPES,
        default="USER",
    )

    publisher = models.CharField(max_length=180, blank=True)
    source_title = models.CharField(max_length=220)

    source_url = models.URLField(blank=True)
    licence = models.CharField(max_length=160, blank=True)

    retrieved_on = models.DateField(null=True, blank=True)

    source_version = models.CharField(max_length=100, blank=True)
    source_hash = models.CharField(max_length=128, blank=True)

    review_state = models.CharField(
        max_length=12,
        choices=REVIEW_STATES,
        default="UNREVIEWED",
    )

    reviewer_notes = models.TextField(blank=True)

    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_profile_evidence",
    )

    reviewed_at = models.DateTimeField(null=True, blank=True)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_profile_evidence",
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

        indexes = [
            models.Index(
                fields=["field_path", "review_state"],
                name="api_profile_field__c84e54_idx",
            )
        ]

    def clean(self):
        super().clean()

        if self.evidence_type not in dict(self.EVIDENCE_TYPES):
            raise ValidationError({
                "evidence_type": "Invalid evidence type."
            })

        if self.review_state not in dict(self.REVIEW_STATES):
            raise ValidationError({
                "review_state": "Invalid evidence review state."
            })

        has_reviewer = self.reviewed_by_id is not None
        has_timestamp = self.reviewed_at is not None

        if has_reviewer != has_timestamp:
            raise ValidationError({
                "reviewed_at": (
                    "Reviewer and review timestamp must be recorded together."
                )
            })

        if self.review_state == "REVIEWED" and not has_reviewer:
            raise ValidationError({
                "review_state": (
                    "Reviewed evidence must have a recorded reviewer "
                    "and review timestamp."
                )
            })

        if self.source_hash:
            if len(self.source_hash) not in (64, 128):
                raise ValidationError({
                    "source_hash": "Expected a SHA-256 or SHA-512 digest."
                })

            try:
                int(self.source_hash, 16)
            except ValueError:
                raise ValidationError({
                    "source_hash": "Hash must contain hexadecimal characters."
                })

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)

    def __str__(self):
        return (
            f"{self.profile.reference}: "
            f"{self.field_path or 'general evidence'}"
        )


# Mobility ecosystem models


from .mobility_models import (
    MobilityStation,
    DriverProfile,
    MobilityBooking,
    DriverLocationPing,
    OTPChallenge,
    NotificationMessage,
    WhatsAppInboundMessage,
    SupportTicket,
    WalletTransaction,
    MpesaPayment,
)

from .account_models import UserAccount

from .ecosystem_models import MarketplaceListing, FinanceOffer, FinanceApplication, BatteryPassport, ServiceRecord


from .mfa_models import MFADevice, MFARecoveryCode

from .access_models import (
    Organisation,
    OrganisationMembership,
    SecurityRole,
    Permission,
    RolePermission,
    RoleAssignment,
    AccessAuditEvent,
)