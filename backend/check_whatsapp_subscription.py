from pathlib import Path
from dotenv import load_dotenv
import os
import json
import urllib.request
import urllib.error

load_dotenv(Path(__file__).resolve().parent / ".env")

version = os.getenv("META_GRAPH_VERSION", "v26.0")
waba = os.getenv("META_WHATSAPP_BUSINESS_ACCOUNT_ID")
token = os.getenv("META_WHATSAPP_TOKEN")

print("WABA configured:", bool(waba))
print("Access token configured:", bool(token))

if not waba or not token:
    raise SystemExit("Missing WhatsApp configuration in .env")

url = f"https://graph.facebook.com/{version}/{waba}/subscribed_apps"
request = urllib.request.Request(
    url,
    headers={"Authorization": f"Bearer {token}"}
)

try:
    with urllib.request.urlopen(request, timeout=20) as response:
        print("HTTP:", response.status)
        print(json.dumps(json.loads(response.read()), indent=2))
except urllib.error.HTTPError as error:
    print("HTTP:", error.code)
    print(error.read().decode())
except Exception as error:
    print("Connection error:", str(error))
