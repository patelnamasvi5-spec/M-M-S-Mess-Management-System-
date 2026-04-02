import os
import django
import sys

sys.path.append(r'c:\Users\patel\OneDrive\Desktop\internship\mess_management')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from core.models import VotingCandidate

def fix_image():
    try:
        momo = VotingCandidate.objects.get(name__icontains="Momos")
        # High quality dumpling/momo image
        momo.image_url = "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?q=80&w=800&auto=format&fit=crop"
        momo.save()
        print(f"Updated {momo.name} image to: {momo.image_url}")
    except VotingCandidate.DoesNotExist:
        print("Momo candidate not found!")

if __name__ == '__main__':
    fix_image()
