"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { RiskInput } from "@/lib/simulation";
import { motion } from "framer-motion";
import { fadeInLeft } from "@/lib/animations";

interface ControlPanelProps {
    onSimulate: (data: RiskInput) => void;
    onReset: () => void;
    isSimulating?: boolean;
}

export function ControlPanel({ onSimulate, onReset, isSimulating }: ControlPanelProps) {
    const defaultValues = {
        income: 75000,
        creditScore: 720,
        age: 35,
        loanAmount: 25000
    };

    const [income, setIncome] = useState(defaultValues.income);
    const [creditScore, setCreditScore] = useState(defaultValues.creditScore);
    const [age, setAge] = useState(defaultValues.age);
    const [loanAmount, setLoanAmount] = useState(defaultValues.loanAmount);

    const handleReset = () => {
        setIncome(defaultValues.income);
        setCreditScore(defaultValues.creditScore);
        setAge(defaultValues.age);
        setLoanAmount(defaultValues.loanAmount);
        onReset();
    };

    return (
        <motion.div
            className="bg-card border border-white/10 rounded-xl p-6 h-full flex flex-col shadow-2xl"
            initial="hidden"
            animate="visible"
            variants={fadeInLeft}
        >
            <div className="flex items-center gap-2 mb-6">
                <div className="w-1 h-5 bg-green-500 rounded-full" />
                <h2 className="text-lg font-semibold text-white">Risk Parameters</h2>
            </div>

            <div className="space-y-8 flex-1">
                {/* Income Slider */}
                <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Annual Income</span>
                        <span className="text-white font-mono">${income.toLocaleString()}</span>
                    </div>
                    <input
                        type="range"
                        min="20000"
                        max="300000"
                        step="1000"
                        value={income}
                        onChange={(e) => setIncome(Number(e.target.value))}
                        className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-green-500"
                    />
                    <div className="flex justify-between text-xs text-gray-600 font-mono">
                        <span>$20K</span>
                        <span>$300K</span>
                    </div>
                </div>

                {/* Credit Score Slider */}
                <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Credit Score</span>
                        <span className="text-white font-mono">{creditScore}</span>
                    </div>
                    <input
                        type="range"
                        min="300"
                        max="850"
                        value={creditScore}
                        onChange={(e) => setCreditScore(Number(e.target.value))}
                        className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-green-500"
                    />
                    <div className="flex justify-between text-xs text-gray-600 font-mono">
                        <span>300</span>
                        <span>850</span>
                    </div>
                </div>

                {/* Age Input */}
                <div className="space-y-3">
                    <label className="text-sm text-gray-400">Age (Years)</label>
                    <input
                        type="number"
                        min="18"
                        max="100"
                        value={age}
                        onChange={(e) => setAge(Number(e.target.value))}
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-green-500 transition-colors"
                    />
                </div>

                {/* Loan Amount Input */}
                <div className="space-y-3">
                    <label className="text-sm text-gray-400">Loan Amount</label>
                    <div className="relative">
                        <span className="absolute left-4 top-3 text-gray-500">$</span>
                        <input
                            type="number"
                            min="1000"
                            step="1000"
                            value={loanAmount}
                            onChange={(e) => setLoanAmount(Number(e.target.value))}
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 pl-8 text-white focus:outline-none focus:border-green-500 transition-colors"
                        />
                    </div>
                </div>
            </div>

            <div className="mt-8 space-y-4">
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onSimulate({ income, creditScore, age, loanAmount })}
                    className={cn(
                        "w-full py-4 rounded-lg font-bold text-black transition-all",
                        "bg-green-500 hover:bg-green-400 shadow-[0_0_20px_rgba(34,197,94,0.3)]",
                        isSimulating && "opacity-80 cursor-wait"
                    )}
                >
                    {isSimulating ? "Simulating..." : "▶ Simulate Risk"}
                </motion.button>
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleReset}
                    className="w-full py-3 rounded-lg text-gray-400 border border-transparent hover:border-gray-700 hover:text-white transition-colors text-sm"
                >
                    Reset Parameters
                </motion.button>
            </div>
        </motion.div>
    );
}
