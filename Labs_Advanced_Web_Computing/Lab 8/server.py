from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse
import json
import random
import time

FAILURE_RATE = 0.30
DELAY_SECONDS = 0.15


class LabHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        path = urlparse(self.path).path

        if path == "/api/data":
            time.sleep(DELAY_SECONDS)

            if random.random() < FAILURE_RATE:
                self.send_response(503)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"error": "Temporary server failure"}).encode())
                return

            response = {
                "message": "Fresh result from the server",
                "created_at": time.strftime("%H:%M:%S")
            }
            body = json.dumps(response).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        super().do_GET()


if __name__ == "__main__":
    print("Lab 8 server running at http://localhost:8000")
    print("Failure rate:", int(FAILURE_RATE * 100), "%")
    print("Press Ctrl+C to stop the server.")
    ThreadingHTTPServer(("localhost", 8000), LabHandler).serve_forever()
