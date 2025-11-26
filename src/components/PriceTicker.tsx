import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface PriceTickerProps {
  symbol: string;
}

export const PriceTicker = ({ symbol }: PriceTickerProps) => {
  const [price, setPrice] = useState(4134.20);
  const [change, setChange] = useState(0);
  const [trend, setTrend] = useState<"up" | "down" | "neutral">("neutral");

  useEffect(() => {
    const interval = setInterval(() => {
      setPrice((prev) => {
        const changeAmount = (Math.random() - 0.5) * 2;
        const newPrice = prev + changeAmount;
        setChange(changeAmount);
        setTrend(changeAmount > 0 ? "up" : "down");
        return parseFloat(newPrice.toFixed(2));
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-6 bg-card border border-border rounded-lg p-4">
      <div>
        <div className="text-sm text-muted-foreground font-medium">{symbol}</div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-foreground">${price.toFixed(2)}</span>
          <span className={`text-sm font-medium flex items-center gap-1 ${
            trend === "up" ? "text-success" : "text-destructive"
          }`}>
            {trend === "up" ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {Math.abs(change).toFixed(2)} ({((change / price) * 100).toFixed(2)}%)
          </span>
        </div>
      </div>
    </div>
  );
};
