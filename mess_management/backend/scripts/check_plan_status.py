import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from core.models import StudentProfile

students = StudentProfile.objects.all()
print(f"{'Username':<20} | {'Roll':<15} | {'Plan Days':<10}")
print("-" * 50)
for s in students:
    print(f"{s.user.username:<20} | {s.roll_number:<15} | {s.remaining_plan_days:<10}")
