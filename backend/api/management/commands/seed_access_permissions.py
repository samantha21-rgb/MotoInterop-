from django.core.management.base import BaseCommand

from api.access_models import Permission
from api.access_permissions import ALL_PERMISSIONS


class Command(BaseCommand):
    help = "Register MotoInterop's central access permissions."

    def handle(self, *args, **options):
        created_count = 0
        existing_count = 0

        for code in ALL_PERMISSIONS:
            resource, action = code.split(".", 1)

            permission, created = Permission.objects.get_or_create(
                code=code,
                defaults={
                    "name": f"{resource.replace('_', ' ').title()} "
                            f"{action.replace('_', ' ').title()}",
                    "description": (
                        f"Allows the user to {action.replace('_', ' ')} "
                        f"for {resource.replace('_', ' ')}."
                    ),
                    "resource": resource,
                    "action": action,
                },
            )

            if created:
                created_count += 1
            else:
                existing_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Permission seeding complete. "
                f"Created: {created_count}; "
                f"Already existing: {existing_count}."
            )
        )