
import os
import django
import sys
import uuid
import random

# Setup Django environment
sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from rest_framework.test import APIRequestFactory
from core.views import RegisterStudentView
import json

def test_register():
    factory = APIRequestFactory()
    uid = str(uuid.uuid4())[:8]
    data = {
        "username": f"user_{uid}",
        "email": f"user_{uid}@example.com",
        "password": "password123",
        "roll_number": f"ROLL_{uid}",
        "contact_number": "1234567890",
        "hostel_name": "Block A",
        "room_number": "101",
        "mess_plan": "Monthly"
    }
    
    print(f"Attempting register with: {data['username']}")
    
    request = factory.post('/api/auth/register/', data, format='json')
    view = RegisterStudentView.as_view()
    
    try:
        response = view(request)
        print(f"Status Code: {response.status_code}")
        print(f"Response Data: {response.data}")
        if response.status_code == 500:
             print("Reproduced 500 error!")
    except Exception as e:
        print("EXCEPTION CAUGHT:")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_register()
