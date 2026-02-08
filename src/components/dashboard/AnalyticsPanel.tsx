"use client";

import { ShieldCheck, AlertTriangle, CheckCircle, XCircle, Brain } from "lucide-react";
import { RiskResult } from "@/lib/simulation";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { fadeInRight, staggerContainer, fadeInUp } from "@/lib/animations";

interface AnalyticsPanelProps {
    result: RiskResult | null;
}

export function AnalyticsPanel({ result }: AnalyticsPanelProps) {
    if (!result) return <EmptyAnalytics />;

    const { riskScore, probability, decision, confidence, featureImportance } = result;

    const getDecisionColor = (d: string) => {
        if (d === "APPROVE") return "text-green-500";
        if (d === "REJECT") return "text-red-500";
        return "text-yellow-500";
    };

    const getDecisionIcon = (d: string) => {
        if (d === "APPROVE") return <CheckCircle className="w-8 h-8 text-green-500" />;
        if (d === "REJECT") return <XCircle className="w-8 h-8 text-red-500" />;
        return <AlertTriangle className="w-8 h-8 text-yellow-500" />;
    };

    return (
        <motion.div
            className="flex flex-col gap-6 h-full"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
        >
            {/* Risk Probability Card */}
            <motion.div
                variants={fadeInRight}
                className="bg-card border border-white/10 rounded-xl p-6 shadow-xl relative overflow-hidden group"
            >
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <ShieldCheck className={cn("w-24 h-24", riskScore > 50 ? "text-red-500" : "text-green-500")} />
                </div>

                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Brain className="w-5 h-5 text-blue-400" />
                        <h3 className="text-white font-medium">Model Decision</h3>
                    </div>
                    <div className="text-xs text-gray-400 font-mono">CONFIDENCE: {confidence}%</div>
                </div>

                <div className="text-center py-4 flex flex-col items-center gap-2">
                    {getDecisionIcon(decision)}
                    <div className={cn("text-4xl font-bold tracking-wider", getDecisionColor(decision))}>
                        {decision}
                    </div>
                    <div className="text-sm text-gray-400 mt-1">
                        Risk Probability: <span className="text-white">{(probability * 100).toFixed(1)}%</span>
                    </div>
                </div>

                <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden mt-4">
                    <motion.div
                        className={cn("h-full", riskScore > 50 ? "bg-red-500" : "bg-green-500")}
                        initial={{ width: 0 }}
                        animate={{ width: `${riskScore}%` }}
                        transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
                    />
                </div>
            </motion.div>

            {/* Feature Impact Card */}
            <motion.div
                variants={fadeInRight}
                className="bg-card border border-white/10 rounded-xl p-6 shadow-xl flex-1 overflow-y-auto"
            >
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <div className="w-1 h-5 bg-blue-500 rounded-full" />
                        <h3 className="text-white font-medium">Explainability (SHAP)</h3>
                    </div>
                </div>

                <div className="space-y-5">
                    {featureImportance.map((item, index) => (
                        <motion.div
                            key={item.feature}
                            className="space-y-1"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 + (index * 0.1) }}
                        >
                            <div className="flex justify-between text-xs text-gray-400">
                                <span>{item.feature}</span>
                                <span className={cn(item.impact > 0 ? "text-red-400" : "text-green-400")}>
                                    {item.impact > 0 ? "+" : ""}{item.impact.toFixed(1)} impact
                                </span>
                            </div>
                            <div className="flex items-center gap-2 h-2 relative bg-gray-800/50 rounded-full">
                                {/* Center line */}
                                <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gray-600/50" />

                                <motion.div
                                    className="h-full rounded-full absolute"
                                    initial={{ width: 0 }}
                                    animate={{
                                        width: `${Math.min(50, Math.abs(item.impact))}%`,
                                        left: item.impact > 0 ? "50%" : `${50 - Math.min(50, Math.abs(item.impact))}%`
                                    }}
                                    transition={{ duration: 0.8, delay: 0.5 + (index * 0.1) }}
                                    style={{ backgroundColor: item.color }}
                                />
                            </div>
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </motion.div>
    );
}

function EmptyAnalytics() {
    return (
        <motion.div
            className="flex flex-col gap-6 h-full opacity-50 pointer-events-none"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
        >
            <motion.div variants={fadeInUp} className="bg-card border border-white/10 rounded-xl p-6 shadow-xl h-48 flex items-center justify-center">
                <div className="text-gray-500">Run simulation to view analytics</div>
            </motion.div>
            <motion.div variants={fadeInUp} className="bg-card border border-white/10 rounded-xl p-6 shadow-xl flex-1 flex items-center justify-center">
                <div className="text-gray-500">Waiting for data...</div>
            </motion.div>
        </motion.div>
    )
}
