"use client";

import { useState } from "react";
import { TopBar } from "@/components/dashboard/TopBar";
import { ControlPanel } from "@/components/dashboard/ControlPanel";
import { ChartPanel } from "@/components/dashboard/ChartPanel";
import { AnalyticsPanel } from "@/components/dashboard/AnalyticsPanel";
import { StockAnalyzerPanel } from "@/components/dashboard/StockAnalyzerPanel";
import { RiskResult, RiskInput } from "@/lib/simulation";
import { api } from "@/lib/api";

export default function Home() {
  const [simulationResult, setSimulationResult] = useState<RiskResult | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isStockAnalyzerOpen, setIsStockAnalyzerOpen] = useState(false);

  const handleSimulate = async (data: RiskInput) => {
    setIsSimulating(true);
    try {
      const result = await api.fetchRiskAssessment(data);
      setSimulationResult(result);
    } catch (error) {
      console.error("Simulation failed:", error);
      // Optional: Add toast or error state here
    } finally {
      setIsSimulating(false);
    }
  };

  const handleReset = () => {
    setSimulationResult(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans overflow-hidden">
      <TopBar onOpenStockAnalysis={() => setIsStockAnalyzerOpen(true)} />

      <StockAnalyzerPanel
        isOpen={isStockAnalyzerOpen}
        onClose={() => setIsStockAnalyzerOpen(false)}
      />

      <main className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 p-6 h-[calc(100vh-80px)]">
        {/* Left Panel: Inputs */}
        <div className="md:col-span-3 h-full overflow-y-auto">
          <ControlPanel onSimulate={handleSimulate} onReset={handleReset} isSimulating={isSimulating} />
        </div>

        {/* Center Panel: Visualization */}
        <div className="md:col-span-6 h-full flex flex-col">
          <ChartPanel result={simulationResult} isSimulating={isSimulating} />
        </div>

        {/* Right Panel: Analytics */}
        <div className="md:col-span-3 h-full overflow-y-auto">
          <AnalyticsPanel result={simulationResult} />
        </div>
      </main>
    </div>
  );
}
