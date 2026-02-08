export type MarketCategory =
    | "Stocks"
    | "Funds"
    | "Futures"
    | "Forex"
    | "Crypto"
    | "Indices";

export const MARKET_CATEGORIES: MarketCategory[] = [
    "Stocks", "Funds", "Futures", "Forex", "Crypto", "Indices"
];

export interface MarketSymbol {
    symbol: string;
    name: string;
    description: string;
}

export const MARKET_DATA: Record<MarketCategory, MarketSymbol[]> = {
    Stocks: [
        { symbol: "NASDAQ:AAPL", name: "Apple Inc.", description: "Technology" },
        { symbol: "NASDAQ:TSLA", name: "Tesla, Inc.", description: "Automotive" },
        { symbol: "NASDAQ:NVDA", name: "NVIDIA Corp", description: "Semiconductors" },
        { symbol: "NASDAQ:MSFT", name: "Microsoft", description: "Technology" },
        { symbol: "NYSE:GME", name: "GameStop", description: "Retail" },
        { symbol: "NASDAQ:AMZN", name: "Amazon", description: "E-Commerce" },
        { symbol: "NASDAQ:GOOGL", name: "Alphabet", description: "Technology" },
        { symbol: "NYSE:JPM", name: "JPMorgan", description: "Finance" },
    ],
    Funds: [
        { symbol: "AMEX:SPY", name: "SPDR S&P 500", description: "ETF" },
        { symbol: "NASDAQ:QQQ", name: "Invesco QQQ", description: "ETF" },
        { symbol: "AMEX:ARKK", name: "ARK Innovation", description: "ETF" },
        { symbol: "AMEX:VTI", name: "Vanguard Total", description: "ETF" },
    ],
    Futures: [
        { symbol: "CME_MINI:ES1!", name: "S&P 500 E-Mini", description: "Futures" },
        { symbol: "CME_MINI:NQ1!", name: "Nasdaq 100 E-Mini", description: "Futures" },
        { symbol: "COMEX:GC1!", name: "Gold", description: "Commodity" },
        { symbol: "NYMEX:CL1!", name: "Crude Oil", description: "Commodity" },
    ],
    Forex: [
        { symbol: "FX:EURUSD", name: "EUR/USD", description: "Major" },
        { symbol: "FX:GBPUSD", name: "GBP/USD", description: "Major" },
        { symbol: "FX:USDJPY", name: "USD/JPY", description: "Major" },
        { symbol: "FX:AUDUSD", name: "AUD/USD", description: "Major" },
        { symbol: "FX:USDCAD", name: "USD/CAD", description: "Major" },
    ],
    Crypto: [
        { symbol: "BINANCE:BTCUSDT", name: "Bitcoin", description: "Cryptocurrency" },
        { symbol: "BINANCE:ETHUSDT", name: "Ethereum", description: "Smart Contracts" },
        { symbol: "BINANCE:SOLUSDT", name: "Solana", description: "L1 Chain" },
        { symbol: "BINANCE:DOGEUSDT", name: "Dogecoin", description: "Meme Coin" },
        { symbol: "BINANCE:ADAUSDT", name: "Cardano", description: "Smart Contracts" },
    ],
    Indices: [
        { symbol: "FOREXCOM:SPXUSD", name: "S&P 500", description: "Index" },
        { symbol: "FOREXCOM:NSXUSD", name: "Nasdaq 100", description: "Index" },
        { symbol: "FOREXCOM:DJI", name: "Dow Jones", description: "Index" },
        { symbol: "TVC:UKX", name: "FTSE 100", description: "UK Index" },
    ]
};
