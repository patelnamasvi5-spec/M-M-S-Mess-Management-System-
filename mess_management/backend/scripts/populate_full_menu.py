import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from core.models import MenuItem, WeeklyMenu

def populate_full_menu():
    print("Clearing old menu data...")
    MenuItem.objects.all().delete()
    WeeklyMenu.objects.all().delete()

    print("Creating Menu Items...")
    
    # --- Breakfast Items ---
    # Healthy
    b_h1, _ = MenuItem.objects.get_or_create(item_name="Sprouts Salad", category="Breakfast", price=20.00)
    b_h2, _ = MenuItem.objects.get_or_create(item_name="Oats Porridge", category="Breakfast", price=25.00)
    b_h3, _ = MenuItem.objects.get_or_create(item_name="Boiled Eggs (2)", category="Breakfast", price=15.00)
    b_h4, _ = MenuItem.objects.get_or_create(item_name="Fruit Bowl", category="Breakfast", price=40.00)
    # Foodie
    b_f1, _ = MenuItem.objects.get_or_create(item_name="Aloo Paratha with Butter", category="Breakfast", price=40.00)
    b_f2, _ = MenuItem.objects.get_or_create(item_name="Chole Bhature", category="Breakfast", price=50.00)
    b_f3, _ = MenuItem.objects.get_or_create(item_name="Masala Dosa", category="Breakfast", price=50.00)
    b_f4, _ = MenuItem.objects.get_or_create(item_name="Poori Bhaji", category="Breakfast", price=40.00)
    # Staples
    b_s1, _ = MenuItem.objects.get_or_create(item_name="Tea", category="Breakfast", price=10.00)
    b_s2, _ = MenuItem.objects.get_or_create(item_name="Coffee", category="Breakfast", price=15.00)
    b_s3, _ = MenuItem.objects.get_or_create(item_name="Milk", category="Breakfast", price=15.00)
    b_s4, _ = MenuItem.objects.get_or_create(item_name="Bread & Butter", category="Breakfast", price=20.00)

    # --- New Breakfast Variety Items ---
    b_v1, _ = MenuItem.objects.get_or_create(item_name="Poha", category="Breakfast", price=30.00)
    b_v2, _ = MenuItem.objects.get_or_create(item_name="Upma", category="Breakfast", price=30.00)
    b_v3, _ = MenuItem.objects.get_or_create(item_name="Idli Sambar", category="Breakfast", price=40.00)
    b_v4, _ = MenuItem.objects.get_or_create(item_name="Bread Omelette", category="Breakfast", price=45.00)

    # --- Lunch Items ---
    # Healthy
    l_h1, _ = MenuItem.objects.get_or_create(item_name="Multigrain Roti", category="Lunch", price=0.00)
    l_h2, _ = MenuItem.objects.get_or_create(item_name="Boiled Veggies", category="Lunch", price=0.00)
    l_h3, _ = MenuItem.objects.get_or_create(item_name="Dal Tadka (Less Oil)", category="Lunch", price=0.00)
    l_h4, _ = MenuItem.objects.get_or_create(item_name="Brown Rice", category="Lunch", price=0.00)
    l_h5, _ = MenuItem.objects.get_or_create(item_name="Curd", category="Lunch", price=0.00)
    # Foodie
    l_f1, _ = MenuItem.objects.get_or_create(item_name="Butter Naan", category="Lunch", price=0.00)
    l_f2, _ = MenuItem.objects.get_or_create(item_name="Paneer Butter Masala", category="Lunch", price=0.00)
    l_f3, _ = MenuItem.objects.get_or_create(item_name="Veg Kofta", category="Lunch", price=0.00)
    l_f4, _ = MenuItem.objects.get_or_create(item_name="Jeera Rice", category="Lunch", price=0.00)
    l_f5, _ = MenuItem.objects.get_or_create(item_name="Gulab Jamun", category="Lunch", price=20.00)
    # Staples
    l_s1, _ = MenuItem.objects.get_or_create(item_name="Plain Rice", category="Lunch", price=0.00)
    l_s2, _ = MenuItem.objects.get_or_create(item_name="Chapati", category="Lunch", price=0.00)
    l_s3, _ = MenuItem.objects.get_or_create(item_name="Pickle & Papad", category="Lunch", price=0.00)

    # --- New Lunch Variety Items ---
    l_v1, _ = MenuItem.objects.get_or_create(item_name="Chole Rice", category="Lunch", price=0.00)
    l_v2, _ = MenuItem.objects.get_or_create(item_name="Mix Veg Curry", category="Lunch", price=0.00)
    l_v3, _ = MenuItem.objects.get_or_create(item_name="Kadai Paneer", category="Lunch", price=0.00)
    l_v4, _ = MenuItem.objects.get_or_create(item_name="Rajma Chawal", category="Lunch", price=0.00)
    l_v5, _ = MenuItem.objects.get_or_create(item_name="Aloo Gobhi", category="Lunch", price=0.00)
    l_v6, _ = MenuItem.objects.get_or_create(item_name="Kadhi Pakora", category="Lunch", price=0.00)

    # --- Dinner Items ---
    # Healthy
    d_h1, _ = MenuItem.objects.get_or_create(item_name="Vegetable Khichdi", category="Dinner", price=0.00)
    d_h2, _ = MenuItem.objects.get_or_create(item_name="Moong Dal Soup", category="Dinner", price=0.00)
    d_h3, _ = MenuItem.objects.get_or_create(item_name="Roasted Chicken/Paneer", category="Dinner", price=0.00)
    # Foodie
    d_f1, _ = MenuItem.objects.get_or_create(item_name="Veg Biryani", category="Dinner", price=0.00)
    d_f2, _ = MenuItem.objects.get_or_create(item_name="Veg Manchurian", category="Dinner", price=0.00)
    d_f3, _ = MenuItem.objects.get_or_create(item_name="Fried Rice", category="Dinner", price=0.00)
    d_f4, _ = MenuItem.objects.get_or_create(item_name="Schezwan Noodles", category="Dinner", price=0.00)
    d_f5, _ = MenuItem.objects.get_or_create(item_name="Ice Cream", category="Dinner", price=25.00)

    # --- New Dinner Variety (Fast Food & More) ---
    d_v1, _ = MenuItem.objects.get_or_create(item_name="Veg Pizza (Personal)", category="Dinner", price=120.00)
    d_v2, _ = MenuItem.objects.get_or_create(item_name="White Sauce Pasta", category="Dinner", price=80.00)
    d_v3, _ = MenuItem.objects.get_or_create(item_name="French Fries", category="Dinner", price=40.00)
    d_v4, _ = MenuItem.objects.get_or_create(item_name="Paneer Tikka", category="Dinner", price=90.00)
    d_v5, _ = MenuItem.objects.get_or_create(item_name="Lentil Soup", category="Dinner", price=0.00)
    d_v6, _ = MenuItem.objects.get_or_create(item_name="Steamed Veggies", category="Dinner", price=0.00)

    print("Items Created. Building Weekly Schedule...")

    days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    
    for day in days:
        # Breakfast
        bk, _ = WeeklyMenu.objects.get_or_create(day=day, meal_type="Breakfast")
        bk.menu_items.clear()
        # Every day staples
        bk.menu_items.add(b_s1, b_s2, b_s3, b_s4, b_h4) # Tea, Coffee, Milk, Bread & Butter, Fruit Bowl
        
        # Rotating Specials (No repetition)
        if day == 'Monday':
            bk.menu_items.add(b_f1, b_h1) # Aloo Paratha, Sprouts
        elif day == 'Tuesday':
            bk.menu_items.add(b_v1, b_h3) # Poha, Boiled Eggs
        elif day == 'Wednesday':
            bk.menu_items.add(b_f3, b_h2) # Masala Dosa, Oats
        elif day == 'Thursday':
            bk.menu_items.add(b_v2, b_h1) # Upma, Sprouts
        elif day == 'Friday':
            bk.menu_items.add(b_v3, b_h3) # Idli Sambar, Boiled Eggs
        elif day == 'Saturday':
            bk.menu_items.add(b_f4, b_h2) # Poori Bhaji, Oats
        elif day == 'Sunday':
            bk.menu_items.add(b_f2, b_v4) # Chole Bhature, Bread Omelette

        # Lunch
        ln, _ = WeeklyMenu.objects.get_or_create(day=day, meal_type="Lunch")
        ln.menu_items.clear() # Clear existing to avoid duplicates if re-run
        ln.menu_items.add(l_s1, l_s2, l_s3, l_h5) # Staples + Curd
        
        if day == 'Monday':
            ln.menu_items.add(l_h1, l_h3, l_v1) # Multigrain, Dal, Chole Rice
        elif day == 'Tuesday':
            ln.menu_items.add(l_v2, l_v5, l_h1) # Mix Veg, Aloo Gobhi
        elif day == 'Wednesday':
            ln.menu_items.add(l_v3, l_h3, l_f4) # Kadai Paneer, Dal, Jeera Rice
        elif day == 'Thursday':
            ln.menu_items.add(l_v4, l_v6)      # Rajma Chawal, Kadhi Pakora
        elif day == 'Friday':
            ln.menu_items.add(l_f2, l_f1, l_f5) # Paneer Butter Masala, Naan + SWEET (Gulab Jamun)
        elif day == 'Saturday':
            ln.menu_items.add(l_h1, l_f3, l_h3) # Roti, Veg Kofta, Dal
        elif day == 'Sunday':
            ln.menu_items.add(l_f1, l_f2, l_f4, l_f5) # Feast

        # Dinner
        dn, _ = WeeklyMenu.objects.get_or_create(day=day, meal_type="Dinner")
        dn.menu_items.clear()
        
        if day == 'Monday':
            dn.menu_items.add(d_f1, d_h3, d_v5) # Biryani, Protein, Lentil Soup
        elif day == 'Tuesday':
            dn.menu_items.add(d_v2, d_v3, d_v6) # Pasta, Fries, Steamed Veggies
        elif day == 'Wednesday':
            dn.menu_items.add(d_f2, d_f3, d_f4) # Chinese Special
        elif day == 'Thursday':
            dn.menu_items.add(d_v1, d_v3, d_v5) # Pizza, Fries, Soup
        elif day == 'Friday':
            dn.menu_items.add(d_f1, d_v4, d_v6) # Biryani, Paneer Tikka, Veggies
        elif day == 'Saturday':
            dn.menu_items.add(d_v2, d_f5, d_v5) # Pasta, Ice Cream, Soup
        elif day == 'Sunday':
            dn.menu_items.add(d_h1, d_h2, d_h3) # Light & Healthy (Khichdi, Soup, Protein)

    print("Weekly Menu Populated Successfully!")

if __name__ == '__main__':
    populate_full_menu()
