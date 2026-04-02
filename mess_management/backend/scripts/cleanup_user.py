import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from django.contrib.auth.models import User
from core.models import StudentProfile

def cleanup_namasvi():
    username = 'Namasvi'
    try:
        user = User.objects.get(username=username)
        print(f"Found User: {user.username}")
        
        if hasattr(user, 'studentprofile'):
            print("User has a StudentProfile.")
        else:
            print("WARNING: User has NO StudentProfile (Partial registration).")
            
        user.delete()
        print(f"DELETED User: {username}. You can now register again.")
        
    except User.DoesNotExist:
        print(f"User {username} not found. Safe to register.")

if __name__ == "__main__":
    cleanup_namasvi()
