export interface StockData {
    symbol: string;
    price: number;
    change: number;
    changePercent: number;
    history: { time: string; price: number }[];
}

export interface AnalysisResult {
    symbol: string;
    recommendation: "BUY" | "SELL" | "HOLD";
    confidence: number;
    riskLevel: "LOW" | "MEDIUM" | "HIGH";
    factors: { name: string; impact: "POSITIVE" | "NEGATIVE" | "NEUTRAL"; description: string }[];
}

// Mock Data Generators
const generateHistory = (basePrice: number) => {
    const history = [];
    let price = basePrice;
    for (let i = 0; i < 30; i++) {
        const date = new Date();
        date.setDate(date.getDate() - (29 - i));
        price = price * (1 + (Math.random() - 0.5) * 0.05);
        history.push({
            time: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            price: price
        });
    }
    return history;
};

export const stockService = {
    async getStockData(symbol: string): Promise<StockData> {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 500));

        const basePrice = Math.random() * 500 + 50;
        const changePercent = (Math.random() - 0.5) * 5;
        const change = basePrice * (changePercent / 100);

        return {
            symbol: symbol.toUpperCase(),
            price: basePrice,
            change: change,
            changePercent: changePercent,
            history: generateHistory(basePrice)
        };
    },

    async analyzeStock(symbol: string, data: StockData): Promise<AnalysisResult> {
        // Simulate ML processing delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        const isPositive = data.changePercent > 0;
        const volatility = Math.random();

        let recommendation: "BUY" | "SELL" | "HOLD";
        let confidence = 0;

        if (Math.abs(data.changePercent) > 3) {
            recommendation = isPositive ? "BUY" : "SELL";
            confidence = 85 + Math.random() * 10;
        } else if (Math.abs(data.changePercent) > 1) {
            recommendation = isPositive ? "BUY" : "SELL";
            confidence = 60 + Math.random() * 15;
        } else {
            recommendation = "HOLD";
            confidence = 40 + Math.random() * 20;
        }

        const riskLevel = volatility > 0.7 ? "HIGH" : (volatility > 0.3 ? "MEDIUM" : "LOW");

        return {
            symbol: symbol.toUpperCase(),
            recommendation,
            confidence: Math.round(confidence),
            riskLevel,
            factors: [
                {
                    name: "Trend Momentum",
                    impact: isPositive ? "POSITIVE" : "NEGATIVE",
                    description: `Price is ${isPositive ? 'trending up' : 'trending down'} significantly.`
                },
                {
                    name: "Volatility Index",
                    impact: volatility > 0.5 ? "NEGATIVE" : "POSITIVE",
                    description: volatility > 0.5 ? "Market conditions are unstable." : "Market is stable."
                },
                {
                    name: "Volume Analysis",
                    impact: Math.random() > 0.5 ? "POSITIVE" : "NEUTRAL",
                    description: "Trading volume supports the current trend."
                }
            ]
        };
    }
};
