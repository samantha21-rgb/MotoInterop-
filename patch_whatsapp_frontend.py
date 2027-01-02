from pathlib import Path

path = Path("frontend/src/App.jsx")
source = path.read_text(encoding="utf-8-sig")

replacements = [
    (
        '  GitCompare,\n  Heart,\n} from "lucide-react";\nimport api from "./api";',
        '  GitCompare,\n  Heart,\n  MessageCircle,\n} from "lucide-react";\nimport api from "./api";\nimport WhatsAppInbox from "./components/WhatsAppInbox";',
        "React imports"
    ),
    (
        '  const accountLinks = [\n    ["/notifications", "Notifications", Bell],',
        '  const accountLinks = [\n    ["/whatsapp-inbox", "WhatsApp Inbox", MessageCircle],\n    ["/notifications", "Notifications", Bell],',
        "Account navigation"
    ),
    (
        '    "/notifications": "Notifications & preferences",',
        '    "/notifications": "Notifications & preferences",\n    "/whatsapp-inbox": "WhatsApp Inbox",',
        "Route title"
    ),
    (
        '      <Route path="/notifications" element={<NotificationsDashboard />} />',
        '      <Route path="/notifications" element={<NotificationsDashboard />} />\n      <Route path="/whatsapp-inbox" element={<WhatsAppInbox />} />',
        "Authenticated route"
    ),
]

for old, new, label in replacements:
    count = source.count(old)
    if count != 1:
        raise SystemExit(
            f"PATCH ABORTED: Expected exactly one match for {label}, found {count}. "
            "No changes were written."
        )
    source = source.replace(old, new, 1)

path.write_text(source, encoding="utf-8")
print("App.jsx updated successfully.")
print("1. WhatsAppInbox import added.")
print("2. Shared Account navigation updated.")
print("3. Page title registered.")
print("4. Authenticated route registered.")
