"use client";

import { Activity, Clock } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { RiskResult } from "@/lib/simulation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { scaleIn } from "@/lib/animations";

interface ChartPanelProps {
    result: RiskResult | null;
    isSimulating: boolean;
}

interface ChartData {
    name: number;
    value: number;
}

export function ChartPanel({ result, isSimulating }: ChartPanelProps) {
    const [data, setData] = useState<ChartData[]>([]);
    const [time, setTime] = useState<string>("");

    // Clock Effect
    useEffect(() => {
        // Initial set
        setTime(new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }));

        const interval = setInterval(() => {
            setTime(new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    // Data Generation Effect
    useEffect(() => {
        if (isSimulating) {
            // Keep existing data while simulating
            return;
        }

        if (result) {
            // Generate synthetic history based on result
            const newData = [];
            let currentVal = 50;
            const target = result.riskScore;

            for (let i = 0; i < 20; i++) {
                const noise = (Math.random() - 0.5) * 15;
                const trend = (target - currentVal) * (i / 20);
                currentVal += trend * 0.2 + noise;
                newData.push({
                    name: i,
                    value: Math.max(0, Math.min(100, currentVal))
                });
            }
            newData.push({ name: 20, value: target });
            // Simulate "live" chart update by setting data slightly delayed if needed, 
            // but for React state it's fine.
            setData(newData);
        } else {
            // Generate default random walk if no result (reset or initial)
            const initial = Array.from({ length: 20 }, (_, i) => ({
                name: i,
                value: 40 + Math.random() * 20
            }));
            setData(initial);
        }

    }, [result, isSimulating]);

    const isRiskHigh = result ? result.riskScore > 50 : false;
    const strokeColor = isRiskHigh ? "#ef4444" : "#22c55e";

    return (
        <motion.div
            className="bg-card border border-white/10 rounded-xl p-6 h-full flex flex-col relative overflow-hidden shadow-2xl"
            initial="hidden"
            animate="visible"
            variants={scaleIn}
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-4 z-10">
                <div>
                    <h2 className="text-gray-400 text-sm font-medium">Risk Score Projection</h2>
                    <div className="flex items-baseline gap-3 mt-1">
                        <AnimatePresence mode="wait">
                            {result ? (
                                <motion.div
                                    key="result"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="flex items-baseline gap-3"
                                >
                                    <span className={cn("text-4xl font-bold", isRiskHigh ? "text-red-500" : "text-white")}>
                                        {result.riskScore.toFixed(2)}
                                    </span>
                                    <span className={cn("text-sm font-medium", isRiskHigh ? "text-red-400" : "text-green-500")}>
                                        {isRiskHigh ? "↗ High Risk" : "↘ Low Risk"}
                                    </span>
                                </motion.div>
                            ) : (
                                <motion.span
                                    key="empty"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="text-4xl font-bold text-gray-600"
                                >
                                    --.--
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
                {isSimulating && (
                    <div className="flex items-center gap-2 bg-yellow-500/10 px-3 py-1.5 rounded-lg border border-yellow-500/20 animate-pulse">
                        <Activity className="w-4 h-4 text-yellow-500" />
                        <span className="text-sm font-mono text-yellow-500">PROCESSING...</span>
                    </div>
                )}
                {!isSimulating && time && (
                    <div className="flex items-center gap-2 bg-gray-900/50 px-3 py-1.5 rounded-lg border border-white/5">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-mono text-gray-300">LIVE: {time}</span>
                    </div>
                )}
            </div>

            {/* Chart Area */}
            <div className="flex-1 w-full relative -ml-4">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                        data={data}
                        margin={{ top: 10, right: 30, left: 20, bottom: 20 }}
                    >
                        <defs>
                            <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={strokeColor} stopOpacity={0.3} />
                                <stop offset="95%" stopColor={strokeColor} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                        <XAxis
                            dataKey="name"
                            stroke="#555"
                            tick={{ fill: '#666', fontSize: 10 }}
                            tickLine={false}
                            axisLine={false}
                            label={{ value: 'Simulation Horizon', position: 'insideBottomRight', offset: -10, fill: '#444', fontSize: 10 }}
                        />
                        <YAxis
                            domain={[0, 100]}
                            stroke="#555"
                            tick={{ fill: '#666', fontSize: 10 }}
                            tickLine={false}
                            axisLine={false}
                            label={{ value: 'Risk Score', angle: -90, position: 'insideLeft', fill: '#444', fontSize: 10 }}
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#111', borderColor: '#333' }}
                            itemStyle={{ color: '#fff' }}
                            labelStyle={{ color: '#888' }}
                            formatter={(value: number | string | Array<number | string> | undefined) => [Number(value ?? 0).toFixed(1), "Risk Score"]}
                            labelFormatter={(label) => `Step ${label}`}
                        />
                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke={strokeColor}
                            strokeWidth={2}
                            fill="url(#colorRisk)"
                            animationDuration={1500}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </motion.div>
    );
}
