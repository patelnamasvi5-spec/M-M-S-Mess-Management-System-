import os
import django
import random
from datetime import date, timedelta
from decimal import Decimal

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from django.contrib.auth.models import User
from core.models import (
    StudentProfile, InventoryItem, InventoryLog, Attendance, 
    Leave, Bill, Payment, Feedback, MenuItem, WeeklyMenu
)

def populate_all():
    print("Populating all tables with dummy data...")

    # 1. Create Users & Profiles
    print("Creating Students...")
    for i in range(1, 6):
        username = f"student_{i}"
        if not User.objects.filter(username=username).exists():
            user = User.objects.create_user(username=username, email=f"{username}@example.com", password="password123")
            StudentProfile.objects.create(
                user=user,
                roll_number=f"CS2025_{i}",
                hostel_name=random.choice(["Block A", "Block B", "Block C"]),
                room_number=f"{random.randint(100, 300)}",
                contact_number=f"98765432{i}0",
                mess_plan="Monthly",
                joining_date=date(2025, 1, 1)
            )

    students = StudentProfile.objects.all()

    # 2. Inventory
    print("Creating Inventory...")
    items = [
        ("Rice", "kg", 50, 100),
        ("Dal Arhar", "kg", 30, 80),
        ("Oil", "ltr", 20, 50),
        ("Wheat Flour", "kg", 100, 150),
        ("Potatoes", "kg", 40, 60),
        ("Tomatoes", "kg", 10, 20),
        ("Milk", "ltr", 50, 70),
    ]
    
    inventory_objs = []
    for name, unit, min_lvl, qty in items:
        obj, created = InventoryItem.objects.get_or_create(
            item_name=name,
            defaults={'unit': unit, 'minimum_level': min_lvl, 'quantity': qty}
        )
        if not created: # Reset qty
            obj.quantity = qty
            obj.save()
        inventory_objs.append(obj)

    # 3. Inventory Logs
    print("Creating Inventory Logs...")
    for item in inventory_objs:
        InventoryLog.objects.create(
            inventory_item=item,
            quantity_changed=10,
            action_type="Added"
        )
        InventoryLog.objects.create(
            inventory_item=item,
            quantity_changed=2,
            action_type="Consumed"
        )

    # 4. Attendance
    print("Creating Attendance...")
    today = date.today()
    for student in students:
        # Mark present for breakfast today
        Attendance.objects.get_or_create(
            student=student,
            date=today,
            meal_type="Breakfast",
            status="Present"
        )

    # 5. Leaves
    print("Creating Leaves...")
    Leave.objects.get_or_create(
        student=students[0],
        from_date=today + timedelta(days=5),
        to_date=today + timedelta(days=7),
        reason="Going home for festival",
        status="Approved"
    )
    Leave.objects.get_or_create(
        student=students[1],
        from_date=today + timedelta(days=2),
        to_date=today + timedelta(days=3),
        reason="Sick Leave",
        status="Pending"
    )

    # 6. Bills
    print("Creating Bills...")
    bill, _ = Bill.objects.get_or_create(
        student=students[0],
        start_date=date(2025, 1, 1),
        billing_type="Monthly",
        defaults={'total_meals': 80, 'payment_status': 'Unpaid'}
    )
    # Trigger save logic
    bill.save() 

    bill_paid, _ = Bill.objects.get_or_create(
        student=students[1],
        start_date=date(2025, 1, 1),
        billing_type="Monthly",
        defaults={'total_meals': 85, 'payment_status': 'Paid'}
    )
    bill_paid.save()

    # 7. Payments
    print("Creating Payments...")
    if bill_paid.payment_status == 'Paid':
        Payment.objects.get_or_create(
            bill=bill_paid,
            amount_paid=bill_paid.total_amount,
            payment_mode="Online (UPI)",
            transaction_id="TXN123456789"
        )

    # 8. Feedback
    print("Creating Feedback...")
    Feedback.objects.create(
        student=students[2],
        message="Dinner Pav Bhaji was excellent!",
        status="Resolved"
    )
    Feedback.objects.create(
        student=students[3],
        message="Need more variety in breakfast.",
        status="Open"
    )

    print("All dummy data populated successfully!")

if __name__ == '__main__':
    populate_all()
