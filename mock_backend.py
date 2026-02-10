from http.server import HTTPServer, SimpleHTTPRequestHandler
import json
import urllib.parse
from pathlib import Path

class MockBackendHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        parsed_path = urllib.parse.urlparse(self.path)
        path_parts = parsed_path.path.strip('/').split('/')
        
        if path_parts[0] == 'health':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"status": "healthy", "message": "Mock backend is running"}).encode())
        elif path_parts[0] == '':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"message": "Welcome to Finance Todo AI Chatbot API (Mock Backend)"}).encode())
        else:
            super().do_GET()
    
    def do_POST(self):
        parsed_path = urllib.parse.urlparse(self.path)
        path_parts = parsed_path.path.strip('/').split('/')
        
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        
        if '/api/' in self.path and ('chat' in self.path or 'voice' in self.path):
            # Handle chat/voice API requests
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            
            # Send a mock response
            response = {
                "response": "This is a mock response from the backend. In a full implementation, this would connect to the AI model.",
                "timestamp": "2026-02-09T12:30:00Z",
                "success": True
            }
            self.wfile.write(json.dumps(response).encode())
        else:
            self.send_response(404)
            self.end_headers()

if __name__ == "__main__":
    server_address = ('localhost', 8000)
    httpd = HTTPServer(server_address, MockBackendHandler)
    print(f"Starting mock backend server on {server_address}")
    httpd.serve_forever()