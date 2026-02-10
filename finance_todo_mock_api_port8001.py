from http.server import HTTPServer, BaseHTTPRequestHandler
import json
import urllib.parse
import sys

class FinanceTodoAPIHandler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        # Handle preflight requests for CORS
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()

    def do_GET(self):
        # Parse the URL
        parsed_path = urllib.parse.urlparse(self.path)
        path_parts = parsed_path.path.strip('/').split('/')
        
        # Set CORS headers
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        
        if path_parts[0] == 'health':
            self.end_headers()
            response = {"status": "healthy", "message": "Finance Todo AI Chatbot API is running"}
        elif path_parts[0] == 'ready':
            self.end_headers()
            response = {"status": "ready", "message": "Finance Todo AI Chatbot API is ready to serve requests"}
        elif path_parts[0] == '' or (len(path_parts) == 1 and path_parts[0] == ''):
            self.end_headers()
            response = {"message": "Welcome to Finance Todo AI Chatbot API"}
        elif path_parts[0] == 'api' and len(path_parts) >= 3:
            # Handle API requests like /api/{user_id}/chat
            user_id = path_parts[1] if len(path_parts) > 1 else None
            endpoint = path_parts[2] if len(path_parts) > 2 else None
            
            self.end_headers()
            if endpoint == 'chat':
                response = {
                    "user_id": user_id,
                    "endpoint": endpoint,
                    "message": "Chat endpoint accessed",
                    "status": "success"
                }
            elif endpoint == 'voice':
                response = {
                    "user_id": user_id,
                    "endpoint": endpoint,
                    "message": "Voice endpoint accessed",
                    "status": "success"
                }
            else:
                response = {
                    "user_id": user_id,
                    "endpoint": endpoint,
                    "message": f"{endpoint} endpoint accessed",
                    "status": "success"
                }
        else:
            self.end_headers()
            response = {"error": "Endpoint not found", "path": self.path}
        
        self.wfile.write(json.dumps(response).encode())

    def do_POST(self):
        # Parse the URL
        parsed_path = urllib.parse.urlparse(self.path)
        path_parts = parsed_path.path.strip('/').split('/')
        
        # Read the request body
        content_length = int(self.headers['Content-Length'])
        post_body = self.rfile.read(content_length).decode('utf-8')
        
        # Set CORS headers
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        
        if path_parts[0] == 'api' and len(path_parts) >= 3:
            # Handle API requests like /api/{user_id}/chat
            user_id = path_parts[1] if len(path_parts) > 1 else None
            endpoint = path_parts[2] if len(path_parts) > 2 else None
            
            self.end_headers()
            
            # Parse the request body
            try:
                request_data = json.loads(post_body) if post_body else {}
            except json.JSONDecodeError:
                request_data = {}
            
            if endpoint == 'chat':
                response = {
                    "user_id": user_id,
                    "endpoint": endpoint,
                    "request": request_data,
                    "response": "This is a mock response from the backend. In a full implementation, this would connect to the AI model.",
                    "timestamp": "2026-02-09T12:30:00Z",
                    "success": True,
                    "type": "chat"
                }
            elif endpoint == 'voice':
                response = {
                    "user_id": user_id,
                    "endpoint": endpoint,
                    "request": request_data,
                    "response": "Voice processing completed successfully",
                    "timestamp": "2026-02-09T12:30:00Z",
                    "success": True,
                    "type": "voice"
                }
            elif path_parts[0] == 'auth':
                response = {
                    "token": "mock_token_12345",
                    "user": {"id": "mock_user_123", "name": "Mock User", "email": "mock@example.com"},
                    "success": True,
                    "type": "auth"
                }
            else:
                response = {
                    "user_id": user_id,
                    "endpoint": endpoint,
                    "request": request_data,
                    "response": f"Request processed successfully for {endpoint}",
                    "timestamp": "2026-02-09T12:30:00Z",
                    "success": True,
                    "type": "general"
                }
        else:
            self.end_headers()
            response = {
                "error": "Invalid endpoint",
                "path": self.path,
                "request_body": post_body
            }
        
        self.wfile.write(json.dumps(response).encode())

def run_server(port=8001):  # Changed to port 8001 to avoid conflicts
    server_address = ('localhost', port)
    httpd = HTTPServer(server_address, FinanceTodoAPIHandler)
    print(f'Starting Finance Todo AI Chatbot mock API server on port {port}...')
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down the server...")
        httpd.shutdown()

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8001  # Allow specifying port as argument
    run_server(port)