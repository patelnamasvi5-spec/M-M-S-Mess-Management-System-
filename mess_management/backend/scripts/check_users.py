import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from django.contrib.auth.models import User

def check_users():
    print("Checking registered users in MySQL DB...")
    users = User.objects.all()
    if not users:
        print("NO USERS FOUND! Database might be empty.")
    for u in users:
        print(f"User: {u.username} | Email: {u.email} | Active: {u.is_active} | Superuser: {u.is_superuser}")

if __name__ == "__main__":
    check_users()
