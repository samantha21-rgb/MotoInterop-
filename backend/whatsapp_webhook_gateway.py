from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from http.client import HTTPConnection
from urllib.parse import urlsplit
import json

DJANGO_HOST = "127.0.0.1"
DJANGO_PORT = 8000
GATEWAY_HOST = "127.0.0.1"
GATEWAY_PORT = 8001
ALLOWED_PATH = "/api/webhooks/whatsapp/"
MAX_BODY_SIZE = 1_048_576  # 1 MB


class WhatsAppWebhookGateway(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "MotoInteropWebhookGateway"
    sys_version = ""

    def log_message(self, format, *args):
        # Do not log query parameters, which can contain webhook verification data.
        pass

    def respond(self, status, payload, content_type="application/json"):
        if isinstance(payload, str):
            payload = payload.encode("utf-8")

        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Connection", "close")
        self.end_headers()
        self.wfile.write(payload)
        self.close_connection = True

    def forward_to_django(self):
        parsed = urlsplit(self.path)

        # Expose exactly one route. Everything else is rejected.
        if parsed.path != ALLOWED_PATH:
            self.respond(404, json.dumps({"error": "Not found"}))
            return

        if self.headers.get("Transfer-Encoding"):
            self.respond(501, json.dumps({"error": "Transfer encoding not supported"}))
            return

        body = None
        headers = {
            "Host": f"{DJANGO_HOST}:{DJANGO_PORT}",
            "Connection": "close",
        }

        for header in ("Content-Type", "Accept", "X-Hub-Signature-256"):
            value = self.headers.get(header)
            if value:
                headers[header] = value

        if self.command == "POST":
            try:
                content_length = int(self.headers.get("Content-Length", "0"))
            except ValueError:
                self.respond(400, json.dumps({"error": "Invalid content length"}))
                return

            if content_length < 0 or content_length > MAX_BODY_SIZE:
                self.respond(413, json.dumps({"error": "Request body too large"}))
                return

            body = self.rfile.read(content_length)
            if len(body) != content_length:
                self.respond(400, json.dumps({"error": "Incomplete request body"}))
                return

            headers["Content-Length"] = str(content_length)

        target = parsed.path
        if parsed.query:
            target += "?" + parsed.query

        connection = HTTPConnection(DJANGO_HOST, DJANGO_PORT, timeout=15)

        try:
            connection.request(
                self.command,
                target,
                body=body,
                headers=headers,
            )
            response = connection.getresponse()
            response_body = response.read()
            content_type = response.getheader("Content-Type", "application/json")
            self.respond(response.status, response_body, content_type)
        except Exception:
            self.respond(502, json.dumps({"error": "Local webhook service unavailable"}))
        finally:
            connection.close()

    def do_GET(self):
        self.forward_to_django()

    def do_POST(self):
        self.forward_to_django()

    def do_OPTIONS(self):
        self.respond(405, json.dumps({"error": "Method not allowed"}))


if __name__ == "__main__":
    server = ThreadingHTTPServer(
        (GATEWAY_HOST, GATEWAY_PORT),
        WhatsAppWebhookGateway,
    )
    print(f"MotoInterop WhatsApp gateway listening on http://{GATEWAY_HOST}:{GATEWAY_PORT}")
    print(f"Allowed route: {ALLOWED_PATH}")
    server.serve_forever()
