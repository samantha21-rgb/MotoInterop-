# ============================================================
# MOTOInterop — CENTRAL PERMISSION REGISTRY
# ============================================================

# Workspace permissions
WORKSPACE_VIEW = "workspace.view"
WORKSPACE_WRITE = "workspace.write"
WORKSPACE_MANAGE_MEMBERS = "workspace.manage_members"
WORKSPACE_REVIEW = "workspace.review"

# Technical profile permissions
PROFILE_VIEW = "profile.view"
PROFILE_CREATE = "profile.create"
PROFILE_UPDATE = "profile.update"
PROFILE_DELETE = "profile.delete"
PROFILE_REVIEW_EVIDENCE = "profile.review_evidence"

# Analysis permissions
ANALYSIS_VIEW = "analysis.view"
ANALYSIS_RUN = "analysis.run"

# Interface contract permissions
CONTRACT_VIEW = "contract.view"
CONTRACT_CREATE = "contract.create"
CONTRACT_UPDATE = "contract.update"
CONTRACT_DELETE = "contract.delete"
CONTRACT_CREATE_REVISION = "contract.create_revision"
CONTRACT_VALIDATE = "contract.validate"

# Dataset permissions
DATASET_VIEW = "dataset.view"
DATASET_UPLOAD = "dataset.upload"
DATASET_DELETE = "dataset.delete"

# Organisation permissions
ORGANISATION_VIEW = "organisation.view"
ORGANISATION_MANAGE = "organisation.manage"
ORGANISATION_MANAGE_MEMBERS = "organisation.manage_members"

# Platform administration permissions
PLATFORM_VIEW = "platform.view"
PLATFORM_MANAGE_USERS = "platform.manage_users"
PLATFORM_MANAGE_ROLES = "platform.manage_roles"
PLATFORM_MANAGE_SETTINGS = "platform.manage_settings"

ALL_PERMISSIONS = [
    WORKSPACE_VIEW,
    WORKSPACE_WRITE,
    WORKSPACE_MANAGE_MEMBERS,
    WORKSPACE_REVIEW,
    PROFILE_VIEW,
    PROFILE_CREATE,
    PROFILE_UPDATE,
    PROFILE_DELETE,
    PROFILE_REVIEW_EVIDENCE,
    ANALYSIS_VIEW,
    ANALYSIS_RUN,
    CONTRACT_VIEW,
    CONTRACT_CREATE,
    CONTRACT_UPDATE,
    CONTRACT_DELETE,
    CONTRACT_CREATE_REVISION,
    CONTRACT_VALIDATE,
    DATASET_VIEW,
    DATASET_UPLOAD,
    DATASET_DELETE,
    ORGANISATION_VIEW,
    ORGANISATION_MANAGE,
    ORGANISATION_MANAGE_MEMBERS,
    PLATFORM_VIEW,
    PLATFORM_MANAGE_USERS,
    PLATFORM_MANAGE_ROLES,
    PLATFORM_MANAGE_SETTINGS,
]