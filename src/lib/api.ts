import { RiskInput, RiskResult, calculateRisk } from "./simulation";
import { calculateRiskClientSide } from "./mockService";

const USE_REAL_API = process.env.NEXT_PUBLIC_USE_REAL_API === 'true';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = {
    /**
     * Fetch risk assessment from backend or use local simulation
     */
    async fetchRiskAssessment(input: RiskInput): Promise<RiskResult> {
        if (USE_REAL_API) {
            try {
                const response = await fetch(`${API_URL}/risk-assessment`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(input),
                });

                if (!response.ok) {
                    throw new Error(`API error: ${response.statusText}`);
                }

                return await response.json();
            } catch (error) {
                console.warn("API failed, falling back to client-side simulation:", error);
                // Fallback to client-side calc
                await new Promise(resolve => setTimeout(resolve, 800));
                return calculateRiskClientSide(input);
            }
        } else {
            // Simulate network delay
            await new Promise(resolve => setTimeout(resolve, 800));
            return calculateRisk(input);
        }
    }
};
