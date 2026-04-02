import requests
import json

BASE_URL = 'http://127.0.0.1:8000/api'

def test_dashboard():
    # Login as Student (who is also an authenticated user, though logic might restrict later)
    # Ideally should test as Admin, but for quick check 'student_1' is fine if I didn't set IsAdminUser
    # Let's use the Superuser 'admin' logic if I implemented a login for it, but CustomLoginView 
    # uses User model. So 'admin' should work.
    
    print("Logging in as Admin...")
    resp = requests.post(f'{BASE_URL}/auth/login/', json={'username': 'admin', 'password': 'admin123'})
    
    if resp.status_code == 200:
        token = resp.json()['access']
        print("Login Successful. Fetching Dashboard Stats...")
        
        headers = {'Authorization': f'Bearer {token}'}
        dash_resp = requests.get(f'{BASE_URL}/dashboard/stats/', headers=headers)
        
        if dash_resp.status_code == 200:
            print("Dashboard Data:")
            print(json.dumps(dash_resp.json(), indent=2))
        else:
            print(f"Failed to fetch stats: {dash_resp.text}")
    else:
        print(f"Login Failed: {resp.text}")

if __name__ == "__main__":
    test_dashboard()
