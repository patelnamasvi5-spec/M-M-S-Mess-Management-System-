import os
import django
import sys

# Add project root to sys.path
sys.path.append(os.getcwd())

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()
from django.urls import get_resolver

def show_urls(urllist, depth=0):
    for entry in urllist:
        print("  " * depth, entry.pattern)
        if hasattr(entry, 'url_patterns'):
            show_urls(entry.url_patterns, depth + 1)

try:
    show_urls(get_resolver().url_patterns)
except Exception as e:
    print(e)
