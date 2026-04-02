import os
import django
import sys
from django.db.models import Count
from django.utils import timezone

sys.path.append(r'c:\Users\patel\OneDrive\Desktop\internship\mess_management')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from core.models import VotingCandidate, Vote

def check_voting_logic():
    print("Checking Voting Logic...")
    try:
        now = timezone.now()
        week_number = int(now.strftime("%Y%W"))
        print(f"Week Number: {week_number}")
        
        # This is the exact query from views.py
        winner = VotingCandidate.objects.filter(
            vote__week_number=week_number
        ).annotate(
            total_votes=Count('vote')
        ).order_by('-total_votes').first()
        
        print(f"Winner: {winner}")
        if winner:
            print(f"Winner Name: {winner.name}")
            
    except Exception as e:
        print("\nCRASHED!")
        print(e)
        import traceback
        traceback.print_exc()

if __name__ == '__main__':
    check_voting_logic()
