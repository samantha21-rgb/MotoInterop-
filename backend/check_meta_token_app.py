from pathlib import Path
from dotenv import load_dotenv
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from urllib.error import HTTPError
import os
import json

load_dotenv(Path(__file__).resolve().parent / ".env")

APP_ID = "1532489422158842"
APP_SECRET = os.getenv("META_APP_SECRET")
TOKEN = os.getenv("META_WHATSAPP_TOKEN")
VERSION = os.getenv("META_GRAPH_VERSION", "v26.0")

if not APP_SECRET or not TOKEN:
    raise SystemExit("Missing META_APP_SECRET or META_WHATSAPP_TOKEN in .env")

params = urlencode({
    "input_token": TOKEN,
    "access_token": f"{APP_ID}|{APP_SECRET}",
})

url = f"https://graph.facebook.com/{VERSION}/debug_token?{params}"
request = Request(url)

try:
    with urlopen(request, timeout=20) as response:
        result = json.loads(response.read().decode())
        data = result.get("data", {})

        print("Token valid:", data.get("is_valid"))
        print("Token app ID:", data.get("app_id"))
        print("Token application:", data.get("application"))
        print("Expires at:", data.get("expires_at"))
        print("Granted permissions:", data.get("scopes"))
except HTTPError as error:
    print("HTTP:", error.code)
    print(error.read().decode())
except Exception as error:
    print("Error:", str(error))
