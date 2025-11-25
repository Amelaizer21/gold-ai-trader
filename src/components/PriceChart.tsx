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
}

const CustomCandlestick = (props: any) => {
  const { x, y, width, height, fill, payload } = props;
  
  if (!payload || payload.open === undefined) return null;
  
  const { open, close, high, low } = payload;
  const isGreen = close >= open;
  const color = isGreen ? "hsl(var(--success))" : "hsl(var(--destructive))";
  
  // Calculate scale factor
  const range = high - low;
  if (range === 0) return null;
  
  const bodyTop = Math.max(open, close);
  const bodyBottom = Math.min(open, close);
  const bodyHeight = bodyTop - bodyBottom;
  
  // Calculate positions (y increases downward)
  const highY = y;
  const lowY = y + height;
  const bodyTopY = y + ((high - bodyTop) / range) * height;
  const bodyBottomY = y + ((high - bodyBottom) / range) * height;
  const bodyHeightPx = bodyBottomY - bodyTopY;
  
  const wickX = x + width / 2;
  const candleWidth = Math.max(width * 0.7, 2);
  const candleX = x + (width - candleWidth) / 2;
  
  return (
    <g>
      {/* Upper wick */}
      <line
        x1={wickX}
        y1={highY}
        x2={wickX}
        y2={bodyTopY}
        stroke={color}
        strokeWidth={1}
      />
      {/* Lower wick */}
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
        height={Math.max(bodyHeightPx, 1)}
        fill={color}
        stroke={color}
        strokeWidth={1}
      />
    </g>
  );
};

export const PriceChart = ({ entryPoint, stopLoss, takeProfit }: PriceChartProps) => {
  const [data, setData] = useState<CandleData[]>([]);

  useEffect(() => {
    // Initialize with candlestick data
    const initialData: CandleData[] = [];
    let currentPrice = 2645;
    
    for (let i = 0; i < 30; i++) {
      const open = currentPrice;
      const change = (Math.random() - 0.5) * 3;
      const close = open + change;
      const high = Math.max(open, close) + Math.random() * 1.5;
      const low = Math.min(open, close) - Math.random() * 1.5;
      
      initialData.push({
        time: new Date(Date.now() - (30 - i) * 2000).toLocaleTimeString(),
        open,
        high,
        low,
        close
      });
      currentPrice = close;
    }
    setData(initialData);

    // Update every 2 seconds with new candle
    const interval = setInterval(() => {
      setData((prev) => {
        const lastCandle = prev[prev.length - 1];
        const open = lastCandle.close;
        const change = (Math.random() - 0.5) * 2;
        const close = open + change;
        const high = Math.max(open, close) + Math.random() * 1;
        const low = Math.min(open, close) - Math.random() * 1;
        
        const newCandle: CandleData = {
          time: new Date().toLocaleTimeString(),
          open,
          high,
          low,
          close
        };
        return [...prev.slice(1), newCandle];
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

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
            domain={['dataMin - 5', 'dataMax + 5']}
            stroke="hsl(var(--muted-foreground))"
            style={{ fontSize: '12px' }}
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
          
          {/* Entry Point Line */}
          {entryPoint && (
            <ReferenceLine 
              y={entryPoint} 
              stroke="hsl(var(--primary))" 
              strokeDasharray="5 5"
              strokeWidth={2}
              label={{ 
                value: `Entry: ${entryPoint.toFixed(2)}`, 
                position: 'right', 
                fill: 'hsl(var(--primary))',
                style: { fontSize: '12px', fontWeight: 600 }
              }}
            />
          )}
          
          {/* Stop Loss Line */}
          {stopLoss && (
            <ReferenceLine 
              y={stopLoss} 
              stroke="hsl(var(--destructive))" 
              strokeDasharray="5 5"
              strokeWidth={2}
              label={{ 
                value: `SL: ${stopLoss.toFixed(2)}`, 
                position: 'right', 
                fill: 'hsl(var(--destructive))',
                style: { fontSize: '12px', fontWeight: 600 }
              }}
            />
          )}
          
          {/* Take Profit Line */}
          {takeProfit && (
            <ReferenceLine 
              y={takeProfit} 
              stroke="hsl(var(--success))" 
              strokeDasharray="5 5"
              strokeWidth={2}
              label={{ 
                value: `TP: ${takeProfit.toFixed(2)}`, 
                position: 'right', 
                fill: 'hsl(var(--success))',
                style: { fontSize: '12px', fontWeight: 600 }
              }}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};
