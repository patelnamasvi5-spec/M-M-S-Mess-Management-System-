import os
import django
import json
import sys

sys.path.append(r'c:\Users\patel\OneDrive\Desktop\internship\mess_management')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from core.models import WeeklyMenu
from core.serializers import WeeklyMenuSerializer

def check_serialization():
    menus = WeeklyMenu.objects.all()
    serializer = WeeklyMenuSerializer(menus, many=True)
    data = serializer.data
    
    # Print first item to see structure
    if data:
        print(json.dumps(data[0], indent=2))
        print(f"Total records: {len(data)}")
        
        # Check specifically for Monday Breakfast
        mon_bk = next((m for m in data if m['day'] == 'Monday' and m['meal_type'] == 'Breakfast'), None)
        if mon_bk:
            print("\nMonday Breakfast Items:")
            print(json.dumps(mon_bk['menu_items'], indent=2))
        else:
            print("\nMonday Breakfast not found in response!")
    else:
        print("No WeeklyMenu data found!")

if __name__ == '__main__':
    check_serialization()
