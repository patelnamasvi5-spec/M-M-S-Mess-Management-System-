import requests
import json

BASE_URL = 'http://127.0.0.1:8000/api'

def test_api():
    # 1. Register Student
    print("--- Testing Registration ---")
    reg_data = {
        "username": "student1",
        "email": "student1@example.com",
        "password": "password123",
        "roll_number": "CS101",
        "hostel_block": "A",
        "room_number": "101"
    }
    try:
        response = requests.post(f'{BASE_URL}/auth/register/', json=reg_data)
        print(f"Status: {response.status_code}")
        print(f"Response: {response.text}")
    except Exception as e:
        print(f"Registration Failed: {e}")

    # 2. Login
    print("\n--- Testing Login ---")
    login_data = {
        "username": "student1",
        "password": "password123"
    }
    token = None
    try:
        response = requests.post(f'{BASE_URL}/auth/login/', json=login_data)
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            token = data.get('access')
            print(f"Token received: {token[:20]}...")
            print(f"Role: {data.get('role')}")
        else:
            print(f"Response: {response.text}")
    except Exception as e:
        print(f"Login Failed: {e}")

    # 3. Access Profile
    if token:
        print("\n--- Testing Profile Access ---")
        headers = {'Authorization': f'Bearer {token}'}
        try:
            response = requests.get(f'{BASE_URL}/profile/', headers=headers)
            print(f"Status: {response.status_code}")
            print(f"Profile Data: {response.json()}")
        except Exception as e:
            print(f"Profile Access Failed: {e}")

if __name__ == "__main__":
    test_api()
