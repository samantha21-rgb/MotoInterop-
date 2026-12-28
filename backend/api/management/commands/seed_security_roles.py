from django.core.management.base import BaseCommand, CommandError

from api.access_models import SecurityRole, Permission, RolePermission


ROLE_DEFINITIONS = {
    # GLOBAL ROLES
    "PLATFORM_ADMIN": {
        "name": "Platform Administrator",
        "scope": "GLOBAL",
        "description": "Manages platform-wide administration.",
        "permissions": [
            "platform.view",
            "platform.manage_users",
            "platform.manage_roles",
            "platform.manage_settings",
        ],
    },

    "SECURITY_ADMIN": {
        "name": "Security Administrator",
        "scope": "GLOBAL",
        "description": "Manages platform security and access governance.",
        "permissions": [
            "platform.view",
            "platform.manage_users",
            "platform.manage_roles",
        ],
    },

    # ORGANISATION ROLES
    "ORG_OWNER": {
        "name": "Organisation Owner",
        "scope": "ORGANISATION",
        "description": "Has full authority within an organisation.",
        "permissions": [
            "organisation.view",
            "organisation.manage",
            "organisation.manage_members",
        ],
    },

    "ORG_ADMIN": {
        "name": "Organisation Administrator",
        "scope": "ORGANISATION",
        "description": "Administrates organisation membership and operations.",
        "permissions": [
            "organisation.view",
            "organisation.manage_members",
        ],
    },

    "ORG_MANAGER": {
        "name": "Organisation Manager",
        "scope": "ORGANISATION",
        "description": "Manages permitted organisation activities.",
        "permissions": [
            "organisation.view",
        ],
    },

    "ORG_AUDITOR": {
        "name": "Organisation Auditor",
        "scope": "ORGANISATION",
        "description": "Read-only organisation oversight.",
        "permissions": [
            "organisation.view",
        ],
    },

    # WORKSPACE ROLES
    "WORKSPACE_OWNER": {
        "name": "Workspace Owner",
        "scope": "WORKSPACE",
        "description": "Has full workspace authority.",
        "permissions": [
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
        ],
    },

    "WORKSPACE_ENGINEER": {
        "name": "Workspace Engineer",
        "scope": "WORKSPACE",
        "description": "Creates and manages technical workspace resources.",
        "permissions": [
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
        ],
    },

    "WORKSPACE_VIEWER": {
        "name": "Workspace Viewer",
        "scope": "WORKSPACE",
        "description": "Read-only workspace access.",
        "permissions": [
            "workspace.view",
            "profile.view",
            "analysis.view",
            "contract.view",
            "dataset.view",
        ],
    },
}


class Command(BaseCommand):
    help = "Create MotoInterop's standard security roles and permissions."

    def handle(self, *args, **options):
        created_roles = 0
        created_mappings = 0

        for code, definition in ROLE_DEFINITIONS.items():
            role, created = SecurityRole.objects.get_or_create(
                code=code,
                defaults={
                    "name": definition["name"],
                    "scope": definition["scope"],
                    "description": definition["description"],
                    "is_system": True,
                    "is_active": True,
                },
            )

            if not created and role.scope != definition["scope"]:
                raise CommandError(
                    f"Role {code} exists with an incorrect scope."
                )

            if created:
                created_roles += 1

            for permission_code in definition["permissions"]:
                try:
                    permission = Permission.objects.get(
                        code=permission_code,
                        is_active=True,
                    )
                except Permission.DoesNotExist:
                    raise CommandError(
                        f"Permission {permission_code} is missing."
                    )

                _, mapping_created = RolePermission.objects.get_or_create(
                    role=role,
                    permission=permission,
                )

                if mapping_created:
                    created_mappings += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Security role seeding complete. "
                f"Roles created: {created_roles}; "
                f"Permission mappings created: {created_mappings}."
            )
        )