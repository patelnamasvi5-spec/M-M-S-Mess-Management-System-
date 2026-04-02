import os
import sys
import django

# Setup Django
sys.path.insert(0, r'c:\Users\patel\OneDrive\Desktop\internship\mess_management')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from core.models import MenuItem

# Define allergen mappings for common Indian mess foods
allergen_data = {
    # Dairy items
    'Milk': {'contains_dairy': True},
    'Butter Naan': {'contains_dairy': True, 'contains_gluten': True},
    'Paneer': {'contains_dairy': True},
    'Paneer Tikka': {'contains_dairy': True},
    'Paneer Butter Masala': {'contains_dairy': True},
    'Curd': {'contains_dairy': True},
    'Lassi': {'contains_dairy': True},
    'Raita': {'contains_dairy': True},
    'Kheer': {'contains_dairy': True},
    'Gulab Jamun': {'contains_dairy': True, 'contains_gluten': True},
    
    # Egg items
    'Boiled Eggs': {'contains_eggs': True},
    'Omelette': {'contains_eggs': True},
    'Egg Curry': {'contains_eggs': True},
    'Scrambled Eggs': {'contains_eggs': True},
    
    # Gluten items
    'Bread': {'contains_gluten': True},
    'Bread & Butter': {'contains_gluten': True, 'contains_dairy': True},
    'Chapati': {'contains_gluten': True},
    'Roti': {'contains_gluten': True},
    'Paratha': {'contains_gluten': True, 'contains_dairy': True},
    'Puri': {'contains_gluten': True},
    'Naan': {'contains_gluten': True},
    'Pasta': {'contains_gluten': True},
    'Samosa': {'contains_gluten': True},
    
    # Nut items
    'Kaju Curry': {'contains_nuts': True},
    'Badam Milk': {'contains_nuts': True, 'contains_dairy': True},
    
    # Soy items
    'Soya Chunks': {'contains_soy': True},
    'Tofu Curry': {'contains_soy': True},
}

# Update menu items
updated_count = 0
for item in MenuItem.objects.all():
    item_name = item.item_name.strip()
    
    # Check if item name matches any allergen data
    for food_name, allergens in allergen_data.items():
        if food_name.lower() in item_name.lower():
            # Update allergen flags
            for allergen_field, value in allergens.items():
                setattr(item, allergen_field, value)
            item.save()
            print(f"✅ Updated: {item_name} - {allergens}")
            updated_count += 1
            break

print(f"\n🎉 Successfully updated {updated_count} menu items with allergen information!")
