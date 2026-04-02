import requests
import json

url = "http://localhost:5173/api/auth/register/" # Frontend proxy
# or directly to django if I knew the port, but 5173 is usually vite proxying to 8000

data = {
    "username": "tester",
    "email": "tester@example.com",
    "password": "Password123!",
    "roll_number": "TEST001",
    "contact_number": "9876543210",
    "hostel_name": "Block A",
    "room_number": "101",
    "mess_plan": "Monthly"
}

try:
    response = requests.post(url, json=data)
    print(f"Status Code: {response.status_code}")
    print("Response Data:")
    print(json.dumps(response.json(), indent=2))
except Exception as e:
    print(f"Error: {e}")
