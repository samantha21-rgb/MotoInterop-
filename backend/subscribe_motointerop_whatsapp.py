from pathlib import Path
from dotenv import load_dotenv
from urllib.request import Request, urlopen
from urllib.error import HTTPError
import os
import json

load_dotenv(Path(__file__).resolve().parent / ".env")

version = os.getenv("META_GRAPH_VERSION", "v26.0")
waba = os.getenv("META_WHATSAPP_BUSINESS_ACCOUNT_ID")
token = os.getenv("META_WHATSAPP_TOKEN")

if not waba or not token:
    raise SystemExit("Missing WABA ID or access token in .env")

url = f"https://graph.facebook.com/{version}/{waba}/subscribed_apps"

request = Request(
    url,
    data=b"",
    headers={"Authorization": f"Bearer {token}"},
    method="POST",
)

try:
    with urlopen(request, timeout=20) as response:
        result = json.loads(response.read().decode())
        print("HTTP:", response.status)
        print(json.dumps(result, indent=2))
except HTTPError as error:
    print("HTTP:", error.code)
    print(error.read().decode())
except Exception as error:
    print("Connection error:", str(error))
