import requests
import json

BASE_URL = 'http://127.0.0.1:8000/api'

def test_api():
    # ... (Previous auth tests omitted for brevity in this run, focusing on Menu)
    
    print("\n--- Testing Weekly Menu API ---")
    try:
        response = requests.get(f'{BASE_URL}/menu/')
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"Items found: {len(data)}")
            # Print first item as sample
            if data:
                print("Sample Entry:")
                print(json.dumps(data[0], indent=2))
        else:
            print(f"Error: {response.text}")
    except Exception as e:
        print(f"Menu Access Failed: {e}")

if __name__ == "__main__":
    test_api()
