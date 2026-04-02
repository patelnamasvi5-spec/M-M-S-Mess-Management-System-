import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from django.contrib.auth.models import User

def fix_auth():
    # 1. Ensure Admin exists and reset password
    try:
        admin = User.objects.get(username='admin')
        admin.set_password('admin123')
        admin.save()
        print("SUCCESS: Admin password reset to 'admin123'")
    except User.DoesNotExist:
        User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
        print("SUCCESS: Admin user created with password 'admin123'")

    # 2. Check for Namasvi
    if User.objects.filter(username='Namasvi').exists():
        print("INFO: User 'Namasvi' EXISTS.")
    elif User.objects.filter(username='Namasvi_patel').exists():
         print("INFO: User 'Namasvi_patel' EXISTS.")
    else:
        print("INFO: User 'Namasvi' does NOT exist (Expected if registration failed).")

    # 3. List all users simply
    print("\nAll Users:")
    for u in User.objects.all():
        print(f"- {u.username}")

if __name__ == "__main__":
    fix_auth()
