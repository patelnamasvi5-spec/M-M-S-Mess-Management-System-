import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from core.models import MenuItem, WeeklyMenu

def populate_clean_menu():
    print("Clearing old menu data...")
    WeeklyMenu.objects.all().delete()
    MenuItem.objects.all().delete()

    print("Creating Perfect Menu Items...")
    
    # Dinner Special (Requested)
    d_pav_bhaji, _ = MenuItem.objects.get_or_create(item_name="Pav Bhaji", category="Dinner", price=0.00)
    d_pulav, _ = MenuItem.objects.get_or_create(item_name="Pulav", category="Dinner", price=0.00)
    d_gulab_jamun, _ = MenuItem.objects.get_or_create(item_name="Gulab Jamun", category="Dinner", price=20.00)

    # Standard Breakfast
    b_poha, _ = MenuItem.objects.get_or_create(item_name="Kanda Poha", category="Breakfast", price=25.00)
    b_tea, _ = MenuItem.objects.get_or_create(item_name="Masala Tea", category="Breakfast", price=10.00)

    # Standard Lunch
    l_thali, _ = MenuItem.objects.get_or_create(item_name="Veg Thali (Roti, Sabji, Dal, Rice)", category="Lunch", price=60.00)
    l_curd, _ = MenuItem.objects.get_or_create(item_name="Curd", category="Lunch", price=15.00)

    days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    
    print("Building Weekly Schedule...")
    for day in days:
        # Breakfast
        bk, _ = WeeklyMenu.objects.get_or_create(day=day, meal_type="Breakfast")
        bk.menu_items.add(b_poha, b_tea)
        
        # Lunch
        ln, _ = WeeklyMenu.objects.get_or_create(day=day, meal_type="Lunch")
        ln.menu_items.add(l_thali, l_curd)
        
        # Dinner - The Requested Perfect Meal
        dn, _ = WeeklyMenu.objects.get_or_create(day=day, meal_type="Dinner")
        dn.menu_items.add(d_pav_bhaji, d_pulav, d_gulab_jamun)

    print("Perfect Menu Populated Successfully!")

if __name__ == '__main__':
    populate_clean_menu()
