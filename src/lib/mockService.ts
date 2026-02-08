import { RiskResult } from "./simulation";
import { MarketSymbol } from "./marketData";

// --- MOCK CONSTANTS ---
export const MOCK_NEWS_FALLBACK = [
    { title: "Global Markets Monitoring Key Economic Data", publisher: "Market Analyst", link: "#", sentiment: "Neutral", providerPublishTime: Date.now() / 1000 },
    { title: "Volatility Steady as Investors Await Fed Signals", publisher: "Trading Desk", link: "#", sentiment: "Neutral", providerPublishTime: Date.now() / 1000 - 3600 },
    { title: "Tech Sector Analysis: Trends and Key Levels", publisher: "Sector Watch", link: "#", sentiment: "Bullish", providerPublishTime: Date.now() / 1000 - 7200 }
];

// --- RISK CALCULATOR (Client-Side) ---
export function calculateRiskClientSide(data: any): RiskResult {
    const { income, creditScore, age, loanAmount } = data;

    // 1. Credit Score: 300 (risky) - 850 (safe)
    const creditFactor = Math.max(0, Math.min(1, (850 - creditScore) / (850 - 300)));

    // 2. Income/Loan Ratio
    const ratio = loanAmount / Math.max(1, income);
    const debtFactor = Math.min(1, ratio * 2);

    // 3. Age
    const ageFactor = age < 25 ? 0.3 : (age > 60 ? 0.1 : 0.0);

    // Weighted Sum
    let rawRisk = (creditFactor * 0.5) + (debtFactor * 0.4) + (ageFactor * 0.1);

    // Add noise
    const noise = (Math.random() - 0.5) * 0.05;
    rawRisk += noise;
    rawRisk = Math.max(0.01, Math.min(0.99, rawRisk));

    const riskScore = Math.round(rawRisk * 100);
    const decision = riskScore > 60 ? "REJECT" : (riskScore > 30 ? "REVIEW" : "APPROVE");
    const confidence = Math.round((0.5 + Math.abs(rawRisk - 0.5)) * 100);

    const features = [
        { feature: "Credit Score", impact: (creditFactor - 0.5) * 40, color: creditFactor > 0.5 ? "#ef4444" : "#22c55e" },
        { feature: "Debt-to-Income", impact: (debtFactor - 0.3) * 50, color: debtFactor > 0.3 ? "#ef4444" : "#22c55e" },
        { feature: "Age", impact: (ageFactor - 0.1) * 20, color: ageFactor > 0.1 ? "#eab308" : "#22c55e" },
        { feature: "Market Volatility", impact: noise * 100, color: "#cbd5e1" }
    ];
    features.sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));

    return {
        riskScore,
        probability: rawRisk,
        decision,
        confidence,
        featureImportance: features
    };
}

// --- SEEDED RNG Helpers ---
function createSeededRandom(seed: number) {
    return () => {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
    };
}

function stringToSeed(str: string) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = ((hash << 5) - hash) + str.charCodeAt(i);
        hash |= 0;
    }
    return Math.abs(hash);
}

// --- STOCK PREDICTOR (Client-Side) ---
export function predictStockClientSide(symbol: string, strategy: string) {
    // Generate Seed based on Symbol + Current Hour (Stable for 1 hour)
    const currentHour = new Date().getHours();
    const seed = stringToSeed(symbol + strategy + currentHour);
    const random = createSeededRandom(seed); // Use this instead of Math.random()

    // Generate realistic-looking dummy data
    let basePrice = 150 + random() * 50;
    const rsi = 30 + random() * 40;
    const volatility = 0.5 + random() * 1.5;

    // Strategy Logic (Mock)
    let predScore = 0.5;
    let details = "Analysis Complete";

    if (strategy.includes("Trend")) {
        const sma50 = basePrice * (0.95 + random() * 0.1);
        const sma200 = basePrice * (0.9 + random() * 0.2);
        predScore = sma50 > sma200 ? 0.7 : 0.3;
        details = `SMA50: ${sma50.toFixed(2)} | SMA200: ${sma200.toFixed(2)}`;
    } else if (strategy.includes("Momentum")) {
        predScore = rsi < 30 ? 0.8 : (rsi > 70 ? 0.2 : 0.5);
        details = `RSI: ${rsi.toFixed(1)} | Stoch: ${(random() * 100).toFixed(1)}`;
    } else {
        // AI Neural Engine
        predScore = 0.3 + random() * 0.4; // Random between 0.3 and 0.7
        details = `MLP Inference (Simulated) | Confidence: ${(50 + random() * 40).toFixed(1)}%`;
    }

    let prediction = "HOLD";
    let confidence = 0;

    if (predScore > 0.6) {
        prediction = "BUY";
        confidence = (predScore - 0.5) * 100 * 1.5;
    } else if (predScore < 0.4) {
        prediction = "SELL";
        confidence = (0.5 - predScore) * 100 * 1.5;
    } else {
        prediction = "HOLD";
        confidence = (1 - Math.abs(predScore - 0.5) * 2) * 80;
    }

    // --- MOCK TRADE SETUP ---
    // --- MOCK TRADE SETUP ---
    let tradeSetup = null;

    // Adjust mock price for Crypto symbols to prevent confusion
    if (symbol.includes("BTC")) basePrice = 96000 + random() * 2000;
    if (symbol.includes("ETH")) basePrice = 2800 + random() * 200;

    const volatility_factor = volatility * (basePrice * 0.01);

    // Tighter Day-Trading Multipliers (0.8 / 1.6)
    if (prediction === "BUY") {
        tradeSetup = {
            action: "BUY",
            entry: basePrice.toFixed(2),
            sl: (basePrice - (volatility_factor * 0.8)).toFixed(2),
            tp: (basePrice + (volatility_factor * 1.6)).toFixed(2),
            rr: "1:2.0"
        };
    } else if (prediction === "SELL") {
        tradeSetup = {
            action: "SELL",
            entry: basePrice.toFixed(2),
            sl: (basePrice + (volatility_factor * 0.8)).toFixed(2),
            tp: (basePrice - (volatility_factor * 1.6)).toFixed(2),
            rr: "1:2.0"
        };
    }

    return {
        symbol,
        prediction,
        confidence: Math.min(99, Math.round(confidence)),
        strategy,
        details,
        current_price: basePrice.toFixed(2),
        indicators: {
            rsi: rsi.toFixed(2),
            volatility: volatility.toFixed(2)
        },
        trade_setup: tradeSetup,
        news: MOCK_NEWS_FALLBACK
    };
}
