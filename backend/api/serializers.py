
from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import (
    UserAccount,
    Workspace,
    Membership,
    TechnicalProfile,
    ProfileEvidence,
    AnalysisRun,
    InterfaceContract,
    InterfaceContractRevision,
    DatasetImport,
)

User = get_user_model()



class UserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()
    role_display = serializers.SerializerMethodField()
    account_type = serializers.SerializerMethodField()
    phone_number = serializers.SerializerMethodField()
    organisation_name = serializers.SerializerMethodField()
    is_verified = serializers.SerializerMethodField()
    phone_verified = serializers.SerializerMethodField()
    stakeholder_categories = serializers.SerializerMethodField()
    profile_data = serializers.SerializerMethodField()
    service_preferences = serializers.SerializerMethodField()
    profile_photo = serializers.ImageField(read_only=True)

    def _account(self, obj):
        try:
            return obj.motointerop_account
        except UserAccount.DoesNotExist:
            return None

    def get_role(self, obj):
        account = self._account(obj)
        return "SUPER_ADMIN" if obj.is_superuser else (
            account.role if account else "ENGINEER"
        )

    def get_role_display(self, obj):
        account = self._account(obj)
        return "Super Administrator" if obj.is_superuser else (
            account.get_role_display() if account else "Engineer"
        )

    def get_account_type(self, obj):
        account = self._account(obj)
        return account.account_type if account else "INDIVIDUAL"

    def get_phone_number(self, obj):
        account = self._account(obj)
        return account.phone_number if account else ""

    def get_organisation_name(self, obj):
        account = self._account(obj)
        return account.organisation_name if account else ""

    def get_is_verified(self, obj):
        account = self._account(obj)
        return bool(account and account.is_verified)
    
    def get_phone_verified(self, obj):
        account = self._account(obj)
        return bool(account and account.phone_verified)

    def get_stakeholder_categories(self, obj):
        account = self._account(obj)
        return account.stakeholder_categories if account else []

    def get_profile_data(self, obj):
        account = self._account(obj)
        return account.profile_data if account else {}

    def get_service_preferences(self, obj):
        account = self._account(obj)
        return account.service_preferences if account else []

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "first_name",
            "last_name",
            "email",
            "role",
            "role_display",
            "account_type",
            "phone_number",
            "organisation_name",
            "is_verified",
            "phone_verified",
            "stakeholder_categories",
            "profile_data",
            "profile_photo",
            "service_preferences",
        ]
        read_only_fields = fields


class WorkspaceSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()

    class Meta:
        model = Workspace
        fields = ["id", "name", "created_at", "role"]
        read_only_fields = ["id", "created_at", "role"]

    def get_role(self, obj):
        user = self.context["request"].user

        if obj.owner_id == user.id:
            return "OWNER"

        membership = Membership.objects.filter(
            workspace=obj,
            user=user,
        ).only("role").first()

        return membership.role if membership else None


class ProfileEvidenceSerializer(serializers.ModelSerializer):
    reviewed_by_username = serializers.CharField(
        source="reviewed_by.username",
        read_only=True,
        default=None,
    )

    created_by_username = serializers.CharField(
        source="created_by.username",
        read_only=True,
        default=None,
    )

    class Meta:
        model = ProfileEvidence
        fields = "__all__"
        read_only_fields = [
            "id",
            "profile",
            "created_by",
            "created_at",
            "review_state",
            "reviewer_notes",
            "reviewed_by",
            "reviewed_at",
            "reviewed_by_username",
            "created_by_username",
        ]

    def validate_source_hash(self, value):
        value = value.strip()

        if value and len(value) not in (64, 128):
            raise serializers.ValidationError(
                "Source hash must be a 64-character SHA-256 or "
                "128-character SHA-512 hexadecimal digest."
            )

        if value:
            try:
                int(value, 16)
            except ValueError:
                raise serializers.ValidationError(
                    "Source hash must contain hexadecimal characters only."
                )

        return value


class ProfileSerializer(serializers.ModelSerializer):
    evidence_records = ProfileEvidenceSerializer(
        many=True,
        read_only=True,
    )

    evidence_quality = serializers.SerializerMethodField()

    class Meta:
        model = TechnicalProfile
        fields = "__all__"
        read_only_fields = [
            "id",
            "reference",
            "workspace",
            "created_by",
            "created_at",
            "updated_at",
        ]

    def get_evidence_quality(self, obj):
        from .catalogue_schema import evidence_quality
        return evidence_quality(obj)

    def validate_specifications(self, value):
        if not isinstance(value, dict):
            raise serializers.ValidationError(
                "Specifications must be a JSON object."
            )

        return value

    def validate_evidence_level(self, value):
        requirements = {
            "MANUFACTURER_PUBLISHED": "MANUFACTURER",
            "DATASET_DERIVED": "DATASET",
            "LAB_MEASURED": "LAB",
        }

        allowed = {
            "UNVERIFIED",
            *requirements.keys(),
        }

        if value not in allowed:
            raise serializers.ValidationError(
                "Unsupported evidence classification."
            )

        required_type = requirements.get(value)

        if not required_type:
            return value

        # An elevated classification cannot be assigned during initial
        # profile creation because no evidence can yet be attached.
        if self.instance is None:
            raise serializers.ValidationError(
                "Create the profile first, attach supporting evidence, "
                "obtain owner review, then update its evidence classification."
            )

        has_reviewed_evidence = self.instance.evidence_records.filter(
            evidence_type=required_type,
            review_state="REVIEWED",
            reviewed_by__isnull=False,
            reviewed_at__isnull=False,
        ).exists()

        if not has_reviewed_evidence:
            raise serializers.ValidationError(
                "This classification requires matching evidence reviewed "
                "by a workspace owner."
            )

        return value


class AnalysisSerializer(serializers.ModelSerializer):
    vehicle_name = serializers.CharField(
        source="vehicle.name",
        read_only=True,
    )
    battery_name = serializers.CharField(
        source="battery.name",
        read_only=True,
    )
    station_name = serializers.CharField(
        source="station.name",
        read_only=True,
    )

    class Meta:
        model = AnalysisRun
        fields = "__all__"
        read_only_fields = [
            "id",
            "reference",
            "outcome",
            "passed",
            "failed",
            "unknown",
            "result_snapshot",
            "performed_by",
            "created_at",
        ]


class RevisionSerializer(serializers.ModelSerializer):
    class Meta:
        model = InterfaceContractRevision
        fields = "__all__"
        read_only_fields = [
            "id",
            "version",
            "profile_snapshot",
            "created_by",
            "created_at",
        ]

    def validate_requirements(self, value):
        if not isinstance(value, dict):
            raise serializers.ValidationError(
                "Requirements must be a JSON object."
            )

        return value


class ContractSerializer(serializers.ModelSerializer):
    revisions = RevisionSerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = InterfaceContract
        fields = "__all__"
        read_only_fields = [
            "id",
            "reference",
            "workspace",
            "created_by",
            "created_at",
            "updated_at",
        ]


class DatasetSerializer(serializers.ModelSerializer):
    raw_file = serializers.FileField(
        write_only=True,
        required=False,
    )

    class Meta:
        model = DatasetImport
        fields = "__all__"
        read_only_fields = [
            "id",
            "filename",
            "row_count",
            "column_names",
            "status",
            "uploaded_by",
            "created_at",
            "file_sha256",
            "sample_rows",
            "quality_report",
        ]

    def validate_raw_file(self, value):
        if value.size > 20 * 1024 * 1024:
            raise serializers.ValidationError(
                "Dataset exceeds the 20 MB upload limit."
            )

        if not value.name.lower().endswith(".csv"):
            raise serializers.ValidationError(
                "Only CSV files are supported."
            )

        return value

    def validate(self, attrs):
        attrs.pop("raw_file", None)
        return attrs
