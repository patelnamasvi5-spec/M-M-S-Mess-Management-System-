import os
import django
import pandas as pd

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from core.models import WeeklyMenu

def view_menu():
    print("Fetching menu data...")
    days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    meal_types = ['Breakfast', 'Lunch', 'Dinner']
    
    print("-" * 100)
    print(f"{'Day':<12} | {'Breakfast':<30} | {'Lunch':<30} | {'Dinner':<30}")
    print("-" * 100)

    for day in days:
        row = [day]
        for mt in meal_types:
            try:
                menu = WeeklyMenu.objects.get(day=day, meal_type=mt)
                items = ", ".join([i.item_name for i in menu.menu_items.all()])
                if len(items) > 30:
                    items = items[:27] + "..."
                row.append(items)
            except WeeklyMenu.DoesNotExist:
                row.append(" - ")
        
        print(f"{row[0]:<12} | {row[1]:<30} | {row[2]:<30} | {row[3]:<30}")

    print("-" * 100)
    print("Done!")

if __name__ == '__main__':
    view_menu()
