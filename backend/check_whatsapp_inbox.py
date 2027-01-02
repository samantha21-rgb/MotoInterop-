import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "motointerop.settings")
django.setup()

from rest_framework.test import APIClient
from api.models import WhatsAppInboundMessage

message = WhatsAppInboundMessage.objects.filter(
    text_body__startswith="MotoInterop live inbound test"
).latest("created_at")

if not message.user:
    raise SystemExit("The incoming message has no linked user.")

client = APIClient()
client.defaults["HTTP_HOST"] = "127.0.0.1"
client.force_authenticate(user=message.user)

response = client.get("/api/mobility/whatsapp/inbox/")

print("HTTP status:", response.status_code)

if hasattr(response, "data"):
    print("Response:", response.data)
else:
    print("Response:", response.content.decode("utf-8", errors="replace"))
