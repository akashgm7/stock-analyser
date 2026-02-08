
export interface RiskInput {
    income: number;
    creditScore: number;
    age: number;
    loanAmount: number;
}

export interface RiskResult {
    riskScore: number; // 0-100, where 100 is max risk
    probability: number; // 0-1
    decision: "APPROVE" | "REJECT" | "REVIEW";
    confidence: number;
    featureImportance: { feature: string; impact: number; color: string }[];
}

export function calculateRisk(input: RiskInput): RiskResult {
    const { income, creditScore, age, loanAmount } = input;

    // Normalize inputs to a "risk factor" (0-1 where 1 is risky)
    // 1. Credit Score: 300 (risky) - 850 (safe)
    const creditFactor = Math.max(0, Math.min(1, (850 - creditScore) / (850 - 300)));

    // 2. Income/Loan Ratio: Higher ratio is safer. 
    // Say loan > 50% of income is risky.
    const ratio = loanAmount / (Math.max(1, income));
    const debtFactor = Math.min(1, ratio * 2); // Scale up

    // 3. Age: < 21 risky, > 60 slightly risky? Keep simple.
    // Young = risky
    const ageFactor = age < 25 ? 0.3 : (age > 60 ? 0.1 : 0.0);

    // Weighted Sum
    // heavily weighted on credit score and debt-to-income
    let rawRisk = (creditFactor * 0.5) + (debtFactor * 0.4) + (ageFactor * 0.1);

    // Add "market noise" for simulation feel
    const noise = (Math.random() - 0.5) * 0.05;
    rawRisk += noise;

    // Clamp
    rawRisk = Math.max(0.01, Math.min(0.99, rawRisk));

    const riskScore = Math.round(rawRisk * 100);
    const decision = riskScore > 60 ? "REJECT" : (riskScore > 30 ? "REVIEW" : "APPROVE");
    const confidence = Math.round((0.5 + Math.abs(rawRisk - 0.5)) * 100); // Higher confidence if far from 0.5

    // Feature Importance (SHAP-style)
    // Positive impact = increases risk
    const features = [
        { feature: "Credit Score", impact: (creditFactor - 0.5) * 40, color: creditFactor > 0.5 ? "#ef4444" : "#22c55e" }, // Red if risky, Green if safe
        { feature: "Debt-to-Income", impact: (debtFactor - 0.3) * 50, color: debtFactor > 0.3 ? "#ef4444" : "#22c55e" },
        { feature: "Age", impact: (ageFactor - 0.1) * 20, color: ageFactor > 0.1 ? "#eab308" : "#22c55e" },
        { feature: "Market Volatility", impact: noise * 100, color: "#cbd5e1" }
    ];

    // Sort by absolute impact
    features.sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));

    return {
        riskScore,
        probability: rawRisk,
        decision,
        confidence,
        featureImportance: features
    };
}
