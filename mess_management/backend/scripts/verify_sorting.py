import os
import django
import sys
from django.db.models import IntegerField
from django.db.models.functions import Cast, Substr

# Setup Django
sys.path.append(r'c:\Users\patel\OneDrive\Desktop\internship\mess_management')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from core.models import StudentProfile

def verify_student_sorting():
    print("--- Verifying StudentProfile Sorting ---")
    students = StudentProfile.objects.annotate(
        roll_num_int=Cast(Substr('roll_number', 3), IntegerField())
    ).order_by('roll_num_int')
    
    roll_numbers = [s.roll_number for s in students]
    print(f"Roll Numbers: {roll_numbers}")
    
    # Extract numbers and check if they are sorted
    nums = [int(''.join(filter(str.isdigit, r))) for r in roll_numbers]
    if nums == sorted(nums):
        print("✅ PASS: Roll numbers are correctly sorted numerically.")
    else:
        print("❌ FAIL: Roll numbers are NOT sorted numerically.")
        print(f"Current order: {nums}")
        print(f"Expected order: {sorted(nums)}")

if __name__ == "__main__":
    verify_student_sorting()
