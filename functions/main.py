from flask import Flask, request, jsonify
from flask_cors import CORS
import random
import time
import numpy as np
import pandas as pd
import yfinance as yf
from sklearn.neural_network import MLPRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from firebase_functions import https_fn
from firebase_admin import initialize_app

initialize_app()

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# --- INDICATORS & HELPERS (COPIED FROM APP.PY) ---
def calculate_rsi(data, periods=14):
    delta = data.diff()
    up, down = delta.copy(), delta.copy()
    up[up < 0] = 0
    down[down > 0] = 0
    _gain = up.ewm(span=periods, adjust=False).mean()
    _loss = down.abs().ewm(span=periods, adjust=False).mean()
    RS = _gain / _loss
    return 100 - (100 / (1 + RS))

def calculate_sma(data, window):
    return data.rolling(window=window).mean()

def calculate_ema(data, window):
    return data.ewm(span=window, adjust=False).mean()

def calculate_bollinger_bands(data, window=20):
    sma = calculate_sma(data, window)
    std = data.rolling(window=window).std()
    return sma, sma + (std * 2), sma - (std * 2)

def calculate_macd(data):
    exp1 = calculate_ema(data, 12)
    exp2 = calculate_ema(data, 26)
    macd = exp1 - exp2
    signal = macd.ewm(span=9, adjust=False).mean()
    return macd, signal

def calculate_stochastic(df, window=14):
    low_min = df['Low'].rolling(window=window).min()
    high_max = df['High'].rolling(window=window).max()
    k = 100 * ((df['Close'] - low_min) / (high_max - low_min))
    return k

def calculate_obv(df):
    obv = (np.sign(df['Close'].diff()) * df['Volume']).fillna(0).cumsum()
    return obv

# --- MAPPINGS ---
YFINANCE_MAPPING = {
    "BINANCE:BTCUSDT": "BTC-USD",
    "BINANCE:ETHUSDT": "ETH-USD",
    "BINANCE:SOLUSDT": "SOL-USD",
    "BINANCE:DOGEUSDT": "DOGE-USD",
    "BINANCE:ADAUSDT": "ADA-USD",
    "CME_MINI:ES1!": "ES=F",
    "CME_MINI:NQ1!": "NQ=F",
    "COMEX:GC1!": "GC=F",
    "NYMEX:CL1!": "CL=F",
    "FX:EURUSD": "EURUSD=X",
    "FX:GBPUSD": "GBPUSD=X",
    "FX:USDJPY": "JPY=X",
    "FX:AUDUSD": "AUDUSD=X",
    "FX:USDCAD": "CAD=X",     
    "FOREXCOM:SPXUSD": "^GSPC",
    "FOREXCOM:NSXUSD": "^NDX",
    "FOREXCOM:DJI": "^DJI",
    "TVC:UKX": "^FTSE"
}

# --- NEWS CACHE ---
NEWS_CACHE_TTL = 300
news_cache = {}

def get_live_news(symbol):
    current_time = time.time()
    if symbol in news_cache:
        cached_data, timestamp = news_cache[symbol]
        if current_time - timestamp < NEWS_CACHE_TTL:
            return cached_data

    def fetch_news_safe(ticker_sym):
        try:
            t = yf.Ticker(ticker_sym)
            return t.news
        except:
            return []

    try:
        news = fetch_news_safe(symbol)
        if not news: news = fetch_news_safe("SPY")
        
        if not news:
            result = [
                {
                    "title": "Global Markets Monitoring Key Economic Data",
                    "link": "https://finance.yahoo.com/topic/stock-market-news/",
                    "publisher": "Market Analyst",
                    "sentiment": "Neutral",
                    "providerPublishTime": current_time
                },
                {
                    "title": "Volatility Steady as Investors Await Fed Signals",
                    "link": "https://finance.yahoo.com/news", 
                    "publisher": "Trading Desk",
                    "sentiment": "Neutral",
                    "providerPublishTime": current_time - 3600
                },
                {
                    "title": "Tech Sector Analysis: Trends and Key Levels",
                    "link": "https://finance.yahoo.com/sector/technology",
                    "publisher": "Sector Watch",
                    "sentiment": "Bullish",
                    "providerPublishTime": current_time - 7200
                }
            ]
            news_cache[symbol] = (result, current_time)
            return result
            
        formatted_news = []
        for n in news[:8]:
            title = n.get('title', '')
            if not title: continue 
            link = n.get('link', '#')
            publisher = n.get('publisher', 'Market')
            publish_time = n.get('providerPublishTime', 0)
            bullish = any(w in title.lower() for w in ['surge', 'jump', 'gain', 'buy', 'soar', 'record', 'rally', 'high'])
            bearish = any(w in title.lower() for w in ['drop', 'fall', 'loss', 'sell', 'crash', 'miss', 'dip', 'low', 'feared'])
            sentiment = "Bullish" if bullish else ("Bearish" if bearish else "Neutral")
            formatted_news.append({
                "title": title, "link": link, "publisher": publisher,
                "sentiment": sentiment, "providerPublishTime": publish_time
            })
            
        if not formatted_news:
             return [
                {
                    "title": "Latest Market Developments",
                    "link": "#", "publisher": "System", "sentiment": "Neutral", "providerPublishTime": current_time
                }
             ]

        result = formatted_news[:5]
        news_cache[symbol] = (result, current_time)
        return result
    except:
        return []

# --- STRATEGIES ---
def train_and_predict_mlp(df):
    data = df.copy()
    data['Return'] = data['Close'].pct_change()
    data['Lag1'] = data['Return'].shift(1)
    data['Lag2'] = data['Return'].shift(2)
    data['Lag3'] = data['Return'].shift(3)
    if 'RSI' not in data.columns: data['RSI'] = calculate_rsi(data['Close'])
    if 'Volatility' not in data.columns: data['Volatility'] = data['Close'].rolling(20).std()
    data['SMA_Dist'] = (data['Close'] - data['Close'].rolling(20).mean()) / data['Close'].rolling(20).mean()
    data['Target'] = data['Return'].shift(-1)
    data.dropna(inplace=True)
    
    if len(data) < 50: return 0.5, "Insufficient Data for ML"
    
    features = ['Lag1', 'Lag2', 'Lag3', 'RSI', 'Volatility', 'SMA_Dist']
    X = data[features].values
    y = data['Target'].values
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, shuffle=False)
    
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    model = MLPRegressor(hidden_layer_sizes=(32, 16), activation='relu', solver='adam', max_iter=500, random_state=42)
    model.fit(X_train_scaled, y_train)
    score = model.score(X_test_scaled, y_test)

    # Predict Next Step
    inputs = []
    inputs.append(df['Close'].pct_change().iloc[-1])
    inputs.append(df['Close'].pct_change().iloc[-2])
    inputs.append(df['Close'].pct_change().iloc[-3])
    inputs.append(df['RSI'].iloc[-1])
    inputs.append(df['Volatility'].iloc[-1])
    inputs.append( (df['Close'].iloc[-1] - df['Close'].rolling(20).mean().iloc[-1]) / df['Close'].rolling(20).mean().iloc[-1] )
    
    inputs = np.array(inputs).reshape(1, -1)
    inputs_scaled = scaler.transform(inputs)
    prediction_return = model.predict(inputs_scaled)[0]
    pred_score = max(0, min(1, 0.5 + (prediction_return * 20)))
    return pred_score, f"MLP Trained on {len(data)} samples | R²: {round(score, 3)}"

def strategy_neural_net(df, symbol):
    tech_score, tech_details = train_and_predict_mlp(df)
    return tech_score, tech_details

# --- ROUTES ---
@app.route('/api/stock-news', methods=['POST'])
def stock_news_endpoint():
    data = request.json
    symbol = data.get('symbol', 'AAPL')
    clean_symbol = YFINANCE_MAPPING.get(symbol)
    if not clean_symbol:
        clean_symbol = symbol.split(':')[-1] if ":" in symbol else symbol
    news_feed = get_live_news(clean_symbol)
    return jsonify({"symbol": clean_symbol, "news": news_feed, "timestamp": time.time()})

@app.route('/api/news', methods=['POST'])
def get_news_only():
    return stock_news_endpoint()

@app.route('/api/predict-stock', methods=['POST'])
def predict_stock():
    data = request.json
    symbol = data.get('symbol', 'AAPL')
    strategy_name = data.get('strategy', 'AI Neural Engine')
    clean_symbol = YFINANCE_MAPPING.get(symbol)
    if not clean_symbol:
        clean_symbol = symbol.split(':')[-1] if ":" in symbol else symbol

    try:
        stock = yf.Ticker(clean_symbol)
        df = stock.history(period="1y")
        if df.empty: raise Exception("No data found")
        
        current_price = df['Close'].iloc[-1]
        df['RSI'] = calculate_rsi(df['Close'])
        df['Volatility'] = df['Close'].rolling(window=20).std()
        
        prediction_score, details = strategy_neural_net(df, clean_symbol) # Simplified strict fallback to Neural Net for stability in cloud
        
        news_feed = get_live_news(clean_symbol)
        
        prediction = "HOLD"
        confidence = 0
        if prediction_score > 0.55:
            prediction = "BUY"
            confidence = (prediction_score - 0.55) / 0.45
        elif prediction_score < 0.45:
            prediction = "SELL"
            confidence = (0.45 - prediction_score) / 0.45
        else:
            prediction = "HOLD"
            confidence = 1 - abs(prediction_score - 0.5) * 5
        
        return jsonify({
            "symbol": clean_symbol, "prediction": prediction, "confidence": min(99, round(confidence * 100)),
            "strategy": strategy_name, "details": details, "current_price": round(current_price, 2),
            "indicators": { "rsi": round(df['RSI'].iloc[-1], 2), "volatility": round(df['Volatility'].iloc[-1], 2) },
            "news": news_feed
        })
    except Exception as e:
        return jsonify({"symbol": clean_symbol, "prediction": "NEUTRAL", "confidence": 0, "error": str(e)})

# --- FIREBASE FUNCTION ---
@https_fn.on_request(max_instances=1, memory=512)
def api(req: https_fn.Request) -> https_fn.Response:
    with app.request_context(req.environ):
        return app.full_dispatch_request()
