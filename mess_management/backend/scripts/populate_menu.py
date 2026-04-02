import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from core.models import MenuItem, WeeklyMenu

def populate():
    print("Populating Menu Items...")
    # Clear existing to avoid duplicates in this run if any (optional, but safer for re-runs id needed)
    # MenuItem.objects.all().delete()
    # WeeklyMenu.objects.all().delete()

    # Create Menu Items
    # Breakfast
    b1, _ = MenuItem.objects.get_or_create(item_name="Aloo Paratha", category="Breakfast", price=40.00)
    b2, _ = MenuItem.objects.get_or_create(item_name="Poha with Sev", category="Breakfast", price=30.00)
    b3, _ = MenuItem.objects.get_or_create(item_name="Masala Dosa", category="Breakfast", price=50.00)
    b4, _ = MenuItem.objects.get_or_create(item_name="Idli Sambar", category="Breakfast", price=30.00)

    # Lunch
    l1, _ = MenuItem.objects.get_or_create(item_name="Steamed Rice", category="Lunch", price=0.00)
    l2, _ = MenuItem.objects.get_or_create(item_name="Dal Tadka", category="Lunch", price=0.00)
    l3, _ = MenuItem.objects.get_or_create(item_name="Paneer Butter Masala", category="Lunch", price=0.00)
    l4, _ = MenuItem.objects.get_or_create(item_name="Butter Roti", category="Lunch", price=0.00)
    l5, _ = MenuItem.objects.get_or_create(item_name="Gulab Jamun", category="Lunch", price=20.00)

    # Dinner
    d1, _ = MenuItem.objects.get_or_create(item_name="Veg Biryani", category="Dinner", price=0.00)
    d2, _ = MenuItem.objects.get_or_create(item_name="Mix Veg Curry", category="Dinner", price=0.00)
    d3, _ = MenuItem.objects.get_or_create(item_name="Veg Manchow Soup", category="Dinner", price=0.00)
    d4, _ = MenuItem.objects.get_or_create(item_name="Fried Rice", category="Dinner", price=0.00)

    print("Menu Items created!")

    # Create Weekly Menu
    print("Creating Weekly Menu...")
    
    # Monday
    mon_bk, _ = WeeklyMenu.objects.get_or_create(day="Monday", meal_type="Breakfast")
    mon_bk.menu_items.add(b1, b4)

    mon_ln, _ = WeeklyMenu.objects.get_or_create(day="Monday", meal_type="Lunch")
    mon_ln.menu_items.add(l1, l2, l3, l4)

    mon_dn, _ = WeeklyMenu.objects.get_or_create(day="Monday", meal_type="Dinner")
    mon_dn.menu_items.add(d1, d3)

    # Tuesday
    tue_bk, _ = WeeklyMenu.objects.get_or_create(day="Tuesday", meal_type="Breakfast")
    tue_bk.menu_items.add(b2, b3)

    tue_ln, _ = WeeklyMenu.objects.get_or_create(day="Tuesday", meal_type="Lunch")
    tue_ln.menu_items.add(l1, l2, l5) # Treat

    tue_dn, _ = WeeklyMenu.objects.get_or_create(day="Tuesday", meal_type="Dinner")
    tue_dn.menu_items.add(d2, d4)

    print("Weekly Menu populated for Monday and Tuesday!")

if __name__ == '__main__':
    populate()
