"use client";

import { useEffect, useRef, memo } from 'react';

interface AdvancedChartWidgetProps {
    symbol: string;
    theme?: "light" | "dark";
    autosize?: boolean;
}

export const AdvancedChartWidget = memo(function AdvancedChartWidget({
    symbol,
    theme = "dark",
    autosize = true
}: AdvancedChartWidgetProps) {
    const container = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!container.current) return;

        // Clear previous widget
        container.current.innerHTML = "";

        const script = document.createElement("script");
        script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
        script.type = "text/javascript";
        script.async = true;
        script.innerHTML = JSON.stringify({
            "autosize": autosize,
            "symbol": symbol,
            "interval": "D",
            "timezone": "Etc/UTC",
            "theme": theme,
            "style": "1",
            "locale": "en",
            "enable_publishing": false,
            "allow_symbol_change": true,
            "calendar": false,
            "support_host": "https://www.tradingview.com"
        });

        container.current.appendChild(script);
    }, [symbol, theme, autosize]);

    return (
        <div className="tradingview-widget-container h-full w-full" ref={container} />
    );
});


interface TechnicalAnalysisWidgetProps {
    symbol: string;
    theme?: "light" | "dark";
    autosize?: boolean;
}

export const TechnicalAnalysisWidget = memo(function TechnicalAnalysisWidget({
    symbol,
    theme = "dark",
    autosize = true
}: TechnicalAnalysisWidgetProps) {
    const container = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!container.current) return;

        // Clear previous widget
        container.current.innerHTML = "";

        const script = document.createElement("script");
        script.src = "https://s3.tradingview.com/external-embedding/embed-widget-technical-analysis.js";
        script.type = "text/javascript";
        script.async = true;
        script.innerHTML = JSON.stringify({
            "interval": "1m",
            "width": "100%",
            "isTransparent": true,
            "height": "100%",
            "symbol": symbol,
            "showIntervalTabs": false,
            "displayMode": "single",
            "locale": "en",
            "colorTheme": theme
        });

        container.current.appendChild(script);

    }, [symbol, theme, autosize]);

    return (
        <div className="tradingview-widget-container h-full w-full" ref={container} />
    );
});
