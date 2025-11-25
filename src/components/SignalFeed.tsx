import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Clock } from "lucide-react";

interface Signal {
  id: string;
  type: "buy_entry" | "buy_exit" | "sell_entry" | "sell_exit";
  confidence: number;
  price: number;
  timestamp: string;
  reason: string;
}

export const SignalFeed = () => {
  const [signals, setSignals] = useState<Signal[]>([]);

  useEffect(() => {
    // Simulate AI signals
    const interval = setInterval(() => {
      const types: Signal["type"][] = ["buy_entry", "buy_exit", "sell_entry", "sell_exit"];
      const reasons = [
        "RSI oversold + bullish divergence",
        "Moving average crossover",
        "Support level bounce",
        "Resistance breakout",
        "Volume surge detected",
        "Trend reversal pattern"
      ];

      const newSignal: Signal = {
        id: Date.now().toString(),
        type: types[Math.floor(Math.random() * types.length)],
        confidence: 0.7 + Math.random() * 0.3,
        price: 2640 + Math.random() * 10,
        timestamp: new Date().toISOString(),
        reason: reasons[Math.floor(Math.random() * reasons.length)]
      };

      setSignals((prev) => [newSignal, ...prev].slice(0, 10));
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const getSignalColor = (type: Signal["type"]) => {
    return type.includes("buy") ? "success" : "destructive";
  };

  const getSignalIcon = (type: Signal["type"]) => {
    return type.includes("buy") ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />;
  };

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-foreground">AI Signal Feed</h3>
      <div className="space-y-2 max-h-[600px] overflow-y-auto">
        {signals.map((signal) => (
          <Card key={signal.id} className="p-4 hover:bg-secondary/50 transition-colors">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                {getSignalIcon(signal.type)}
                <Badge 
                  variant={getSignalColor(signal.type) as any}
                  className="font-semibold uppercase text-xs"
                >
                  {signal.type.replace("_", " ")}
                </Badge>
              </div>
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {new Date(signal.timestamp).toLocaleTimeString()}
              </span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Price:</span>
                <span className="font-mono font-semibold">${signal.price.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Confidence:</span>
                <span className="font-semibold text-primary">{(signal.confidence * 100).toFixed(0)}%</span>
              </div>
              <div className="mt-2 text-sm text-muted-foreground italic">
                {signal.reason}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
