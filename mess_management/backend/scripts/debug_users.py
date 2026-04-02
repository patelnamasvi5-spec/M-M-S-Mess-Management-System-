import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from django.contrib.auth.models import User
from core.models import StudentProfile

def list_users():
    print("-" * 80)
    print(f"{'Username':<20} | {'Email':<30} | {'Role':<10} | {'Active'}")
    print("-" * 80)
    
    users = User.objects.all()
    for u in users:
        role = "Admin"
        if hasattr(u, 'studentprofile'):
            role = "Student"
        
        print(f"{u.username:<20} | {u.email:<30} | {role:<10} | {u.is_active}")

    print("-" * 80)

if __name__ == "__main__":
    list_users()
