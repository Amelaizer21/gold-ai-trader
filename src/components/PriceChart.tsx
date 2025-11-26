import { useEffect, useState } from "react";
import { ComposedChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Bar } from "recharts";

interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

interface PriceChartProps {
  entryPoint?: number;
  stopLoss?: number;
  takeProfit?: number;
  timeframe?: string;
  entryType?: "buy" | "sell" | null;
}

const CustomCandlestick = (props: any) => {
  const { x, y, width, height, payload } = props;
  
  if (!payload || payload.open === undefined) return null;
  
  const { open, close, high, low } = payload;
  const isGreen = close >= open;
  const color = isGreen ? "#26a69a" : "#ef5350";
  
  // Calculate scale factor
  const range = high - low;
  if (range === 0) return null;
  
  const bodyTop = Math.max(open, close);
  const bodyBottom = Math.min(open, close);
  
  // Calculate positions (y increases downward)
  const highY = y;
  const lowY = y + height;
  const bodyTopY = y + ((high - bodyTop) / range) * height;
  const bodyBottomY = y + ((high - bodyBottom) / range) * height;
  const bodyHeightPx = Math.max(bodyBottomY - bodyTopY, 0.5);
  
  const wickX = x + width / 2;
  const candleWidth = Math.max(width * 0.6, 1);
  const candleX = x + (width - candleWidth) / 2;
  
  return (
    <g>
      {/* Upper wick (high to body top) */}
      <line
        x1={wickX}
        y1={highY}
        x2={wickX}
        y2={bodyTopY}
        stroke={color}
        strokeWidth={1}
      />
      {/* Lower wick (body bottom to low) */}
      <line
        x1={wickX}
        y1={bodyBottomY}
        x2={wickX}
        y2={lowY}
        stroke={color}
        strokeWidth={1}
      />
      {/* Body */}
      <rect
        x={candleX}
        y={bodyTopY}
        width={candleWidth}
        height={bodyHeightPx}
        fill={isGreen ? color : color}
        stroke={color}
        strokeWidth={0.5}
      />
    </g>
  );
};

export const PriceChart = ({ entryPoint, stopLoss, takeProfit, timeframe = "1m", entryType }: PriceChartProps) => {
  const [data, setData] = useState<CandleData[]>([]);

  const getTimeframeSettings = (tf: string) => {
    const settings: Record<string, { candles: number; interval: number; volatility: number; timeFormat: (date: Date) => string }> = {
      "1m": { candles: 30, interval: 1000, volatility: 1, timeFormat: (d) => d.toLocaleTimeString() },
      "5m": { candles: 24, interval: 2000, volatility: 2, timeFormat: (d) => d.toLocaleTimeString() },
      "15m": { candles: 20, interval: 3000, volatility: 3, timeFormat: (d) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
      "1h": { candles: 24, interval: 4000, volatility: 5, timeFormat: (d) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
      "4h": { candles: 18, interval: 5000, volatility: 8, timeFormat: (d) => d.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit' }) },
      "1d": { candles: 30, interval: 6000, volatility: 15, timeFormat: (d) => d.toLocaleDateString([], { month: 'short', day: 'numeric' }) },
    };
    return settings[tf] || settings["1m"];
  };

  useEffect(() => {
    const settings = getTimeframeSettings(timeframe);
    const initialData: CandleData[] = [];
    let currentPrice = 4134;
    
    for (let i = 0; i < settings.candles; i++) {
      const open = currentPrice;
      const change = (Math.random() - 0.5) * settings.volatility;
      const close = open + change;
      const high = Math.max(open, close) + Math.random() * (settings.volatility * 0.5);
      const low = Math.min(open, close) - Math.random() * (settings.volatility * 0.5);
      
      const timeAgo = Date.now() - (settings.candles - i) * settings.interval;
      initialData.push({
        time: settings.timeFormat(new Date(timeAgo)),
        open,
        high,
        low,
        close
      });
      currentPrice = close;
    }
    setData(initialData);

    const interval = setInterval(() => {
      setData((prev) => {
        const lastCandle = prev[prev.length - 1];
        const open = lastCandle.close;
        const change = (Math.random() - 0.5) * (settings.volatility * 0.7);
        const close = open + change;
        const high = Math.max(open, close) + Math.random() * (settings.volatility * 0.3);
        const low = Math.min(open, close) - Math.random() * (settings.volatility * 0.3);
        
        const newCandle: CandleData = {
          time: settings.timeFormat(new Date()),
          open,
          high,
          low,
          close
        };
        return [...prev.slice(1), newCandle];
      });
    }, settings.interval);

    return () => clearInterval(interval);
  }, [timeframe]);

  return (
    <div className="h-[400px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
          <XAxis 
            dataKey="time" 
            stroke="hsl(var(--muted-foreground))"
            style={{ fontSize: '11px' }}
            interval="preserveStartEnd"
          />
          <YAxis 
            domain={['dataMin - 10', 'dataMax + 10']}
            stroke="hsl(var(--muted-foreground))"
            style={{ fontSize: '12px' }}
            width={60}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
              color: 'hsl(var(--foreground))'
            }}
            content={({ payload }) => {
              if (!payload || !payload[0]) return null;
              const data = payload[0].payload;
              const isGreen = data.close >= data.open;
              return (
                <div className="bg-card border border-border rounded-lg p-3 text-xs">
                  <div className="font-semibold mb-2">{data.time}</div>
                  <div className="space-y-1">
                    <div className="flex justify-between gap-4">
                      <span className="text-muted-foreground">Open:</span>
                      <span className="font-medium">{data.open.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-muted-foreground">High:</span>
                      <span className="font-medium">{data.high.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-muted-foreground">Low:</span>
                      <span className="font-medium">{data.low.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-muted-foreground">Close:</span>
                      <span className={`font-medium ${isGreen ? 'text-success' : 'text-destructive'}`}>
                        {data.close.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            }}
          />
          
          {/* Candlesticks using Bar with custom shape */}
          <Bar 
            dataKey="high" 
            shape={<CustomCandlestick />}
            isAnimationActive={false}
          />
          
          {/* Entry Point Line with Arrow */}
          {entryPoint && entryType && (
            <>
              <ReferenceLine 
                y={entryPoint} 
                stroke={entryType === "buy" ? "hsl(var(--success))" : "hsl(var(--destructive))"} 
                strokeDasharray="5 5"
                strokeWidth={2}
                label={{ 
                  value: `${entryType.toUpperCase()} Entry: ${entryPoint.toFixed(2)}`, 
                  position: 'insideTopRight', 
                  fill: entryType === "buy" ? "hsl(var(--success))" : "hsl(var(--destructive))",
                  style: { fontSize: '13px', fontWeight: 700, background: 'hsl(var(--card))', padding: '4px 8px', borderRadius: '4px' }
                }}
              />
            </>
          )}
          
          {/* Stop Loss Line - Exit Point */}
          {stopLoss && (
            <ReferenceLine 
              y={stopLoss} 
              stroke="hsl(var(--destructive))" 
              strokeDasharray="3 3"
              strokeWidth={2}
              label={{ 
                value: `🛑 Stop Loss: ${stopLoss.toFixed(2)}`, 
                position: 'insideTopRight', 
                fill: 'hsl(var(--destructive))',
                style: { fontSize: '12px', fontWeight: 700, background: 'hsl(var(--card))', padding: '4px 8px', borderRadius: '4px' }
              }}
            />
          )}
          
          {/* Take Profit Line - Exit Point */}
          {takeProfit && (
            <ReferenceLine 
              y={takeProfit} 
              stroke="hsl(var(--success))" 
              strokeDasharray="3 3"
              strokeWidth={2}
              label={{ 
                value: `🎯 Take Profit: ${takeProfit.toFixed(2)}`, 
                position: 'insideBottomRight', 
                fill: 'hsl(var(--success))',
                style: { fontSize: '12px', fontWeight: 700, background: 'hsl(var(--card))', padding: '4px 8px', borderRadius: '4px' }
              }}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};
