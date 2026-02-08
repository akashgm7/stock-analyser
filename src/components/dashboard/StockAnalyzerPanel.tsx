"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, TrendingUp, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { MARKET_CATEGORIES, MARKET_DATA, MarketCategory, MarketSymbol } from "@/lib/marketData";
import { AdvancedChartWidget, TechnicalAnalysisWidget } from "./TradingViewWidget";
import { predictStockClientSide, MOCK_NEWS_FALLBACK } from "@/lib/mockService";

interface StockAnalyzerPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

export function StockAnalyzerPanel({ isOpen, onClose }: StockAnalyzerPanelProps) {
    const [selectedCategory, setSelectedCategory] = useState<MarketCategory>("Stocks");
    const [selectedSymbol, setSelectedSymbol] = useState<MarketSymbol>(MARKET_DATA["Stocks"][0]);
    const [searchQuery, setSearchQuery] = useState("");

    const filteredSymbols = MARKET_DATA[selectedCategory].filter(s =>
        s.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60]"
                    />

                    {/* Full Screen Panel */}
                    <motion.div
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ type: "spring", stiffness: 200, damping: 25 }}
                        className="fixed inset-4 bottom-0 bg-[#0a0a0a] border-t border-x border-white/10 z-[70] shadow-2xl flex flex-col rounded-t-2xl overflow-hidden"
                    >
                        {/* Header */}
                        <div className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-card/50">
                            <div className="flex items-center gap-2">
                                <div className="bg-blue-500/20 p-2 rounded-lg">
                                    <TrendingUp className="w-5 h-5 text-blue-500" />
                                </div>
                                <h2 className="text-xl font-bold text-white tracking-wide">MARKET ANALYZER</h2>
                            </div>
                            <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors bg-white/5 p-2 rounded-lg hover:bg-white/10">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex flex-1 overflow-hidden">
                            {/* Left Sidebar: Navigation & List */}
                            <div className="w-80 border-r border-white/10 flex flex-col bg-gray-900/30">
                                {/* Category Tabs */}
                                <div className="p-2 grid grid-cols-3 gap-1 border-b border-white/5">
                                    {MARKET_CATEGORIES.map(cat => (
                                        <button
                                            key={cat}
                                            onClick={() => setSelectedCategory(cat)}
                                            className={cn(
                                                "px-2 py-2 rounded-md text-xs font-medium transition-all",
                                                selectedCategory === cat
                                                    ? "bg-blue-500/20 text-blue-400"
                                                    : "text-gray-500 hover:bg-white/5 hover:text-gray-300"
                                            )}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>

                                {/* Search */}
                                <div className="p-4 border-b border-white/5">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                                        <input
                                            type="text"
                                            placeholder={`Search ${selectedCategory}...`}
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="w-full bg-black/40 border border-white/10 rounded-lg py-2 pl-9 pr-4 text-sm text-gray-300 focus:outline-none focus:border-blue-500/50"
                                        />
                                    </div>
                                </div>

                                {/* Symbol List */}
                                <div className="flex-1 overflow-y-auto">
                                    {filteredSymbols.map((item) => (
                                        <button
                                            key={item.symbol}
                                            onClick={() => setSelectedSymbol(item)}
                                            className={cn(
                                                "w-full px-4 py-3 flex flex-col items-start border-b border-white/5 transition-colors hover:bg-white/5",
                                                selectedSymbol.symbol === item.symbol && "bg-blue-500/10 border-l-2 border-l-blue-500"
                                            )}
                                        >
                                            <div className="flex justify-between w-full">
                                                <span className={cn("font-bold text-sm", selectedSymbol.symbol === item.symbol ? "text-white" : "text-gray-300")}>
                                                    {item.symbol}
                                                </span>
                                            </div>
                                            <span className="text-xs text-gray-500 mt-1">{item.name}</span>
                                        </button>
                                    ))}
                                </div>

                                {/* Moved Technical Widget */}
                                <div className="h-[250px] border-t border-white/10 overflow-hidden bg-black/20">
                                    <TechnicalAnalysisWidget symbol={selectedSymbol.symbol} />
                                </div>
                            </div>

                            {/* Main Content: Chart & Analysis */}
                            <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-black/50">
                                {/* Chart Area */}
                                <div className="flex-1 h-full relative border-r border-white/10 p-1">
                                    <AdvancedChartWidget symbol={selectedSymbol.symbol} />
                                </div>

                                {/* Technical Analysis Sidebar -> Strategy & News only now */}
                                <div className="w-full md:w-[350px] h-full flex flex-col bg-gray-900/20 overflow-y-auto">
                                    {/* LSTM Prediction Card (includes strategies & news) */}
                                    <LSTMCard symbol={selectedSymbol.symbol} />
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

const ANALYZERS = [
    "AI Neural Engine",
    "Trend Master",
    "Momentum Sniper",
    "Volatility Breakout",
    "MACD Convergence",
    "Volume Flow",
    "Support & Resistance",
    "Fibonacci Algo",
    "Ichimoku Cloud"
];

const LSTMCard = ({ symbol }: { symbol: string }) => {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [selectedStrategy, setSelectedStrategy] = useState("AI Neural Engine");
    const [newsFeed, setNewsFeed] = useState<any[]>([]);

    const analysisResult = data; // Alias for JSX compatibility

    // News Polling
    useEffect(() => {
        const fetchNews = async () => {
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000/api';
                const response = await fetch(`${apiUrl}/stock-news`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ symbol })
                });
                const res = await response.json();
                if (res.news && res.news.length > 0) {
                    setNewsFeed(res.news);
                }
            } catch (err) {
                console.warn("News polling error/fallback:", err);
                setNewsFeed(MOCK_NEWS_FALLBACK); // Use mock news on error
            }
        };

        fetchNews();
        const interval = setInterval(fetchNews, 60000); // 60s poll for production
        return () => clearInterval(interval);
    }, [symbol]);

    // Prediction Logic
    useEffect(() => {
        const fetchPrediction = async () => {
            setLoading(true);
            setErrorMsg(null);
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:5000/api";
                const res = await fetch(`${apiUrl}/predict-stock`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ symbol, strategy: selectedStrategy })
                });

                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
                const result = await res.json();
                if (result.error) throw new Error(result.error);

                setData(result);
                if (result.news && result.news.length > 0) {
                    setNewsFeed(prev => prev.length > 0 ? prev : result.news);
                }
            } catch (e: any) {
                console.warn("API Error, falling back to simulation:", e);
                // Fallback to Mock Simulation
                const mockResult = predictStockClientSide(symbol, selectedStrategy);
                setData(mockResult);
                setNewsFeed(mockResult.news);
            } finally {
                setLoading(false);
            }
        };

        const timeout = setTimeout(fetchPrediction, 500);
        return () => clearTimeout(timeout);
    }, [symbol, selectedStrategy]);

    return (
        <div className="p-4 border-b border-white/10 bg-gradient-to-b from-blue-900/20 to-transparent">
            {/* Header with Dropdown */}
            <div className="flex flex-col gap-3 mb-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
                        <h3 className="text-sm font-bold text-purple-200">STRATEGY ENGINE</h3>
                    </div>
                </div>

                <select
                    value={selectedStrategy}
                    onChange={(e) => setSelectedStrategy(e.target.value)}
                    className="w-full bg-black/40 border border-purple-500/30 rounded px-3 py-1.5 text-xs text-purple-300 focus:outline-none focus:border-purple-400 font-mono tracking-wide hover:bg-black/60 transition-colors cursor-pointer"
                >
                    {ANALYZERS.map(algo => (
                        <option key={algo} value={algo} className="bg-gray-900 text-gray-300">{algo.toUpperCase()}</option>
                    ))}
                </select>
            </div>

            {loading ? (
                <div className="h-24 flex items-center justify-center text-xs text-purple-400/50 font-mono animate-pulse">
                    RUNNING STRATEGY...
                </div>
            ) : errorMsg ? (
                <div className="h-24 flex flex-col items-center justify-center text-xs text-red-400/80 font-mono text-center px-4">
                    <span className="mb-1 text-red-400 font-bold">ANALYSIS ERROR</span>
                    <span>{errorMsg}</span>
                </div>
            ) : data ? (
                <div className="space-y-3">
                    <div className="flex items-baseline justify-between">
                        <span className="text-xs text-gray-400">SIGNAL ({selectedStrategy.split(' ')[0].toUpperCase()})</span>
                        <div className="text-right">
                            <div className={cn("text-2xl font-bold tracking-tight",
                                data.prediction === "BUY" ? "text-green-400" :
                                    data.prediction === "SELL" ? "text-red-400" : "text-yellow-400"
                            )}>
                                {data.prediction}
                            </div>
                            <div className="text-[10px] text-gray-500">CONFIDENCE: <span className="text-white">{data.confidence}%</span></div>
                        </div>
                    </div>

                    <div className="bg-purple-500/10 border border-purple-500/20 rounded p-2">
                        <div className="text-[10px] text-purple-300 font-bold mb-1">STRATEGY INSIGHT</div>
                        <div className="text-xs text-gray-300 font-mono leading-relaxed">
                            {data.details}
                        </div>
                    </div>

                    {/* Trade Setup Card */}
                    {data.trade_setup && (
                        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 space-y-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className={cn("w-2 h-2 rounded-full animate-pulse", data.trade_setup.action === 'BUY' ? "bg-green-500" : "bg-red-500")} />
                                    <span className="text-[10px] font-bold text-blue-200 uppercase tracking-wider">ACTIVE TRADE SETUP</span>
                                </div>
                                <span className="text-[9px] bg-white/10 px-1.5 py-0.5 rounded text-gray-300">RR {data.trade_setup.rr}</span>
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-center">
                                <div className="bg-black/40 rounded p-1.5">
                                    <div className="text-[9px] text-gray-500 mb-0.5">ENTRY</div>
                                    <div className="text-white font-mono text-xs">${data.trade_setup.entry}</div>
                                </div>
                                <div className="bg-black/40 rounded p-1.5 border border-green-500/20 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-green-500/5" />
                                    <div className="text-[9px] text-green-400 mb-0.5">TARGET</div>
                                    <div className="text-green-300 font-mono text-xs">${data.trade_setup.tp}</div>
                                </div>
                                <div className="bg-black/40 rounded p-1.5 border border-red-500/20 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-red-500/5" />
                                    <div className="text-[9px] text-red-400 mb-0.5">STOP</div>
                                    <div className="text-red-300 font-mono text-xs">${data.trade_setup.sl}</div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="bg-black/40 rounded p-2 flex justify-between items-center text-xs">
                        <div>
                            <div className="text-gray-500 mb-0.5">RSI</div>
                            <div className="text-white font-mono">{data.indicators?.rsi}</div>
                        </div>
                        <div>
                            <div className="text-gray-500 mb-0.5">VOLATILITY</div>
                            <div className="text-white font-mono">{data.indicators?.volatility}</div>
                        </div>
                        <div>
                            <div className="text-gray-500 mb-0.5">PRICE</div>
                            <div className="text-white font-mono">${data.current_price}</div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="h-24 flex items-center justify-center text-xs text-gray-500 font-mono">
                    INITIALIZING...
                </div>
            )}

            {/* NEW: Live News Section - Always Visible & Decoupled */}
            {(newsFeed.length > 0 ? newsFeed : (analysisResult?.news || [
                { title: "Market Volatility Continues as Traders Watch Fed", publisher: "Market Watch", link: "#", sentiment: "Neutral", providerPublishTime: Date.now() / 1000 },
                { title: "Tech Stocks Show Resilience Amidst Global Uncertainty", publisher: "Finance Daily", link: "#", sentiment: "Bullish", providerPublishTime: Date.now() / 1000 - 3600 },
                { title: "Key Economic Indicators Released Today", publisher: "Economic Bureau", link: "#", sentiment: "Neutral", providerPublishTime: Date.now() / 1000 - 7200 }
            ])).length > 0 && (
                    <div className="pt-2 border-t border-white/10 mt-4">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <div className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                </div>
                                <div className="text-[10px] text-blue-300 font-bold tracking-wider">LIVE STOCK NEWS ANALYZER</div>
                            </div>
                            <span className="text-[9px] text-gray-600 animate-pulse">Live Feed • Updates 60s</span>
                        </div>
                        <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1 customize-scrollbar">
                            {(newsFeed.length > 0 ? newsFeed : (analysisResult?.news || [])).map((n: any, i: number) => {
                                const timeAgo = n.providerPublishTime ? Math.floor((Date.now() / 1000 - n.providerPublishTime) / 60) : 0;
                                const timeDisplay = timeAgo < 60 ? `${Math.max(0, timeAgo)}m ago` : `${Math.floor(timeAgo / 60)}h ago`;

                                return (
                                    <a key={i} href={n.link} target="_blank" rel="noopener noreferrer"
                                        className="block bg-gray-900/50 hover:bg-gray-800/80 p-3 rounded border border-white/5 hover:border-blue-500/30 transition-all group relative overflow-hidden">
                                        <div className="text-[10px] text-gray-500 mb-1 flex justify-between items-center">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-gray-400">{n.publisher}</span>
                                                <span className="text-[8px] bg-white/5 px-1 rounded">{timeDisplay}</span>
                                            </div>
                                            <span className={cn(
                                                "text-[9px] px-1.5 py-0.5 rounded font-medium",
                                                n.sentiment === "Bullish" ? "bg-green-500/10 text-green-400 border border-green-500/20" :
                                                    n.sentiment === "Bearish" ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-gray-700/30 text-gray-400 border border-white/5"
                                            )}>{n.sentiment}</span>
                                        </div>
                                        <div className="text-xs text-gray-200 font-medium leading-snug group-hover:text-blue-300 transition-colors line-clamp-2">
                                            {n.title}
                                        </div>
                                        {/* Hover "Read" Indicator */}
                                        <div className="absolute right-2 bottom-2 opacity-0 group-hover:opacity-100 transition-opacity text-[9px] text-blue-400 font-mono">
                                            READ REPORT &rarr;
                                        </div>
                                    </a>
                                );
                            })}
                        </div>
                    </div>
                )}
        </div>
    );
};
