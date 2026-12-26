from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


if __name__ == "__main__":
    print("Lab 3 origin server running at http://localhost:8000")
    print("Press Ctrl+C to stop the server.")
    ThreadingHTTPServer(("localhost", 8000), SimpleHTTPRequestHandler).serve_forever()
