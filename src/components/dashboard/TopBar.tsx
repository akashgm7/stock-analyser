import { motion } from "framer-motion";
import { fadeInDown } from "@/lib/animations";
import { Zap, TrendingUp } from "lucide-react";

interface TopBarProps {
    onOpenStockAnalysis?: () => void;
}

export function TopBar({ onOpenStockAnalysis }: TopBarProps) {
    return (
        <motion.header
            className="bg-card/50 backdrop-blur-md border-b border-white/10 h-20 px-8 flex items-center justify-between z-50 sticky top-0"
            initial="hidden"
            animate="visible"
            variants={fadeInDown}
        >
            <div className="flex items-center gap-3">
                <div className="bg-green-500/20 p-2 rounded-lg border border-green-500/30">
                    <Zap className="w-6 h-6 text-green-500" />
                </div>
                <div>
                    <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                        RISK TERMINAL <span className="text-xs font-mono text-green-500 bg-green-500/10 px-1 py-0.5 rounded ml-2">v2.0</span>
                    </h1>
                    <p className="text-xs text-gray-500 font-mono tracking-widest">ADVANCED ANALYTICS ENGINE</p>
                </div>
            </div>

            <div className="flex items-center gap-6">
                <nav className="flex items-center gap-4">
                    <button
                        onClick={onOpenStockAnalysis}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20 transition-all text-xs font-semibold tracking-wide"
                    >
                        <TrendingUp className="w-4 h-4" />
                        STOCK ANALYSER
                    </button>
                </nav>
                <div className="flex flex-col items-end">
                    <span className="text-xs text-gray-500 font-mono">STATUS</span>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_#22c55e]" />
                        <span className="text-sm font-medium text-green-500">ONLINE</span>
                    </div>
                </div>
            </div>
        </motion.header>
    );
}
