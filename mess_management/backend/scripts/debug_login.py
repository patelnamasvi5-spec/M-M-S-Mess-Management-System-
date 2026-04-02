import os
import django
import sys

sys.path.append(r'c:\Users\patel\OneDrive\Desktop\internship\mess_management')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mess_management.settings')
django.setup()

from django.test import Client
from django.contrib.auth.models import User

def check_login():
    print("Checking Login Logic...")
    
    # Ensure admin exists
    try:
        if not User.objects.filter(username='admin').exists():
            User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
    except Exception:
        pass

    try:
        c = Client()
        response = c.post('/api/auth/login/', 
                         {'username': 'admin', 'password': 'admin123'}, 
                         content_type='application/json')
        print(f"Response Status: {response.status_code}")
        if response.status_code != 200:
            print("Response Content (snippet):")
            content = response.content.decode()
            if "Exception Value" in content:
                try:
                    start = content.find("Exception Value:</th>")
                    end = content.find("</pre>", start)
                    print("EXTRACTED EXCEPTION:", content[start:end+6])
                except:
                    print(content[:1000])
            else:
                print(content[:1000])

        else:
            print("Login Successful")
            
    except Exception as e:
        print("\nCRASHED!")
        print(e)
        import traceback
        traceback.print_exc()

if __name__ == '__main__':
    check_login()
