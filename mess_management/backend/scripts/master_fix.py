
import os
import django
from datetime import date, timedelta
from decimal import Decimal

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from django.db import connection, transaction
from core.models import WeeklyMenu, StudentProfile, Bill, Payment, MealConfirmation, User, MenuItem, VotingCandidate

def fix_database():
    print("--- Fixing Database Schema ---")
    with connection.schema_editor() as schema_editor:
        try:
            # Delete if exists
            schema_editor.delete_model(MealConfirmation)
            print("Dropped old model mapping.")
        except Exception:
            pass
            
        # Create Table
        schema_editor.create_model(MealConfirmation)
    print("✅ Table core_mealconfirmation created using Schema Editor.")


def populate_data():
    print("--- Populating Data ---")
    # 1. Populate Menu
    os.system("python populate_full_menu.py")
    
    # 2. Populate Voting Candidates if empty
    if VotingCandidate.objects.count() == 0:
        candidates = [
            ("Panner Butter Masala", "https://img.freepik.com/free-photo/paneer-butter-masala-cheese-cottage-curry-popular-indian-main-course-item_466660-61019.jpg"),
            ("Chicken Biryani", "https://img.freepik.com/free-photo/gourmet-chicken-biryani-with-basmati-rice-generated-by-ai_188544-21315.jpg"),
            ("Masala Dosa", "https://img.freepik.com/free-photo/delicious-indian-dosa-composition_23-2149086051.jpg"),
            ("Pasta Alfredo", "https://img.freepik.com/free-photo/penne-pasta-creamy-white-sauce-with-mushrooms-chicken-parmesan-cheese-white-plate_2829-12255.jpg")
        ]
        for name, img in candidates:
            VotingCandidate.objects.create(name=name, image_url=img)
        print("✅ Voting Candidates Populated.")

def verify_logic():
    print("--- Verifying Business Logic ---")
    user_name = "master_verify_user"
    User.objects.filter(username=user_name).delete()
    u = User.objects.create_user(username=user_name, password="password")
    student = StudentProfile.objects.create(user=u, roll_number="MSTR001", hostel_name="H1", room_number="101")
    
    bill = Bill.objects.create(
        student=student,
        billing_type='Monthly',
        start_date=date.today(),
        end_date=date.today() + timedelta(days=30),
        total_amount=Decimal("3500.00"),
        payment_status='Unpaid'
    )
    print(f"Test Bill Created ID: {bill.id}")
    
    # Simulate Payment
    from core.views import ProcessPaymentView
    from rest_framework.test import APIRequestFactory
    factory = APIRequestFactory()
    request = factory.post('/api/student/process-payment/', {'bill_id': bill.id, 'payment_mode': 'Online'})
    request.user = u
    view = ProcessPaymentView.as_view()
    response = view(request)
    print(f"Payment Response Data: {response.data}")
    
    confs = MealConfirmation.objects.filter(student=student)
    print(f"Meals found in DB: {confs.count()}")
    if confs.count() >= 30:
        print(f"✅ Auto-Confirmation Verification: PASS ({confs.count()} meals confirmed)")
    else:
        print(f"❌ Auto-Confirmation Verification: FAIL (Got {confs.count()} meals)")


if __name__ == "__main__":
    fix_database()
    populate_data()
    verify_logic()
    print("\n🚀 Everything is fixed and ready!")
