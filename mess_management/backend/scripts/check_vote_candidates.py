import os
import django
import sys

sys.path.append(r'c:\Users\patel\OneDrive\Desktop\internship\mess_management')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from core.models import VotingCandidate

def check_candidates():
    candidates = VotingCandidate.objects.all()
    for c in candidates:
        print(f"ID: {c.id} | Name: {c.name} | Image: {c.image_url}")

if __name__ == '__main__':
    check_candidates()
