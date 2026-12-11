from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from api.models import Workspace, ComplianceEvidence

BASE = [
    ("EPRA E-Mobility Guidelines 2023", "EPRA-PCS-1.6", "Charging points: type approval or testing", "Charging points are to be certified and type-approved/tested by KEBS or another accredited agency.", "https://www.epra.go.ke/wp-content/uploads/2023/09/EPRA-E-Mobility-Guidelines.pdf"),
    ("EPRA E-Mobility Guidelines 2023", "EPRA-PCS-1.5", "Public charging station inspection and completion certificate", "The guideline addresses inspection, testing and issuance of a completion certificate before operation.", "https://www.epra.go.ke/wp-content/uploads/2023/09/EPRA-E-Mobility-Guidelines.pdf"),
    ("EPRA E-Mobility Guidelines 2023", "EPRA-BSS-3.1", "Battery swapping station space provision", "The guideline includes provision for adequate space for charging and swapping batteries.", "https://www.epra.go.ke/wp-content/uploads/2023/09/EPRA-E-Mobility-Guidelines.pdf"),
    ("EPRA E-Mobility Guidelines 2023", "EPRA-PCS-1.4", "Competent installation, maintenance and operations workforce", "The guideline addresses appropriate licences, certifications and training for relevant personnel.", "https://www.epra.go.ke/wp-content/uploads/2023/09/EPRA-E-Mobility-Guidelines.pdf"),
    ("EPRA E-Mobility Charging Infrastructure Guidelines 2025", "EPRA-2025-APP-15", "Electrical engineer report and design documentation", "The public charging station retail supply licence application requirements call for an engineer's report covering design calculations, drawings and electrical equipment.", "https://www.epra.go.ke/sites/default/files/2025-03/E-Mobility%20Charging%20Infrastructure%20Guidelines.pdf"),
    ("EPRA E-Mobility Charging Infrastructure Guidelines 2025", "EPRA-2025-APP-16", "Licensed electrical contractor installation and testing", "The application requirements address installation and testing by licensed electrical contractors and supporting certificates.", "https://www.epra.go.ke/sites/default/files/2025-03/E-Mobility%20Charging%20Infrastructure%20Guidelines.pdf"),
    ("EPRA E-Mobility Charging Infrastructure Guidelines 2025", "EPRA-2025-APP-17", "Fire safety and lithium-ion battery fire response evidence", "The application requirements include fire safety certification or evidence of capability and measures to contain lithium-ion battery fires.", "https://www.epra.go.ke/sites/default/files/2025-03/E-Mobility%20Charging%20Infrastructure%20Guidelines.pdf"),
]

class Command(BaseCommand):
    help = "Seed an initial EPRA evidence register for the demo workspace; applicability remains unconfirmed."
    def handle(self, *args, **options):
        user = User.objects.filter(username="moto_builder_2026").first()
        if not user:
            self.stdout.write(self.style.WARNING("Demo user not found. Run seed_demo first.")); return
        workspaces = Workspace.objects.filter(owner=user)
        count = 0
        for ws in workspaces:
            for framework, code, title, description, url in BASE:
                _, created = ComplianceEvidence.objects.get_or_create(
                    workspace=ws, framework=framework, requirement_code=code,
                    defaults={"requirement_title": title, "applicability": "TO_BE_CONFIRMED",
                              "status": "EVIDENCE_REQUIRED", "evidence_description": description,
                              "source_url": url})
                count += int(created)
        self.stdout.write(self.style.SUCCESS(f"Added {count} initial EPRA evidence-register entries."))
