import requests
import json

try:
    url = "http://127.0.0.1:5000/api/stock-news"
    payload = {"symbol": "AAPL"}
    headers = {"Content-Type": "application/json"}
    
    print(f"Sending POST to {url} with {payload}...")
    response = requests.post(url, json=payload, headers=headers)
    
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print("Response JSON:")
        print(json.dumps(data, indent=2))
        
        if data.get('news'):
            print(f"Found {len(data['news'])} news items.")
        else:
            print("WARNING: News list is empty!")
    else:
        print(f"Error: {response.text}")

except Exception as e:
    print(f"Connection Failed: {e}")
