import requests
import json

# Test the registration endpoint
url = "http://127.0.0.1:8000/auth/register"

payload = {
    "name": "Test User",
    "email": "test@example.com",
    "password": "testpassword123"
}

headers = {
    "Content-Type": "application/json"
}

try:
    response = requests.post(url, headers=headers, json=payload)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")