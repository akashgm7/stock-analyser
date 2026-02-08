import yfinance as yf
import json

try:
    t = yf.Ticker("AAPL")
    news = t.news
    if news:
        print(json.dumps(news[0], indent=2))
    else:
        print("No news found")
except Exception as e:
    print(f"Error: {e}")
