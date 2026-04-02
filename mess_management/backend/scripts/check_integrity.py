import os
import django
import sys

sys.path.append(r'c:\Users\patel\OneDrive\Desktop\internship\mess_management')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')

print("Attempting to setup Django...")
try:
    django.setup()
    print("Django setup successful.")
    
    print("Attempting to load URLs...")
    from django.urls import get_resolver
    get_resolver().url_patterns
    print("URL patterns loaded successfully.")
    
except Exception as e:
    print("\nCRASHED!")
    print(e)
    # import traceback
    # traceback.print_exc()
