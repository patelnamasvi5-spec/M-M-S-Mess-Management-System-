import os
import django
import sys
from datetime import date, timedelta

# Setup Django
sys.path.append(r'c:\Users\patel\OneDrive\Desktop\internship\mess_management')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from core.models import StudentProfile, Leave, User, Bill
from core.views import AdminAttendanceListView
from rest_framework.test import APIRequestFactory, force_authenticate

def test_leave_workflow():
    print("--- Testing Student Leave Workflow ---")
    
    # 1. Setup Student
    user, _ = User.objects.get_or_create(username='test_student_leave')
    student, _ = StudentProfile.objects.get_or_create(user=user, roll_number='TESTLEAVE01')
    
    # Create Bill and Payment to make student show up in attendance
    leave_date = date.today() + timedelta(days=2)
    Bill.objects.get_or_create(
        student=student,
        start_date=leave_date - timedelta(days=1),
        end_date=leave_date + timedelta(days=1),
        payment_status='Paid'
    )

    # 2. Apply for Leave
    leave = Leave.objects.create(
        student=student,
        from_date=leave_date,
        to_date=leave_date,
        reason="Testing workflow",
        status='Pending'
    )
    print(f"Leave created for {leave_date} (Status: {leave.status})")
    
    # 3. Check Admin Attendance View (Should NOT be 'On Leave' yet)
    factory = APIRequestFactory()
    view = AdminAttendanceListView.as_view()
    
    request = factory.get(f'/api/admin/attendance/?date={leave_date}&meal_type=Lunch')
    # Mock authentication (admin needed for AdminAttendanceListView but we force it)
    admin_user = User.objects.filter(is_staff=True).first()
    force_authenticate(request, user=admin_user)
    
    response = view(request)
    student_data = next((item for item in response.data if item['student_id'] == student.id), None)
    
    if student_data and student_data['status'] != 'On Leave':
        print("✅ Correct: Student is NOT 'On Leave' when status is Pending.")
    else:
        print("❌ Incorrect: Student status in attendance view is wrong for Pending leave.")

    # 4. Approve Leave
    leave.status = 'Approved'
    leave.save()
    print(f"Leave approved for {leave_date}")
    
    # 5. Check Admin Attendance View (Should BE 'On Leave' and Locked)
    response = view(request)
    student_data = next((item for item in response.data if item['student_id'] == student.id), None)
    
    if student_data and student_data['status'] == 'On Leave' and student_data['is_locked'] == True:
        print("✅ PASS: Student is correctly marked 'On Leave' and Locked in Admin Attendance.")
    else:
        print(f"❌ FAIL: Student status in attendance view is: {student_data['status'] if student_data else 'NOT FOUND'}")

    # Cleanup
    leave.delete()
    # student.delete() # Keep student for other tests if needed

if __name__ == "__main__":
    test_leave_workflow()
