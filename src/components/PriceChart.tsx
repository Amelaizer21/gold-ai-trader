import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface ChartDataPoint {
  time: string;
  price: number;
}

export const PriceChart = () => {
  const [data, setData] = useState<ChartDataPoint[]>([]);

  useEffect(() => {
    // Initialize with some data
    const initialData: ChartDataPoint[] = [];
    const basePrice = 2645;
    for (let i = 0; i < 30; i++) {
      initialData.push({
        time: new Date(Date.now() - (30 - i) * 2000).toLocaleTimeString(),
        price: basePrice + (Math.random() - 0.5) * 10
      });
    }
    setData(initialData);

    // Update every 2 seconds
    const interval = setInterval(() => {
      setData((prev) => {
        const newPoint: ChartDataPoint = {
          time: new Date().toLocaleTimeString(),
          price: prev[prev.length - 1].price + (Math.random() - 0.5) * 2
        };
        return [...prev.slice(1), newPoint];
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-[400px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis 
            dataKey="time" 
            stroke="hsl(var(--muted-foreground))"
            style={{ fontSize: '12px' }}
          />
          <YAxis 
            domain={['dataMin - 2', 'dataMax + 2']}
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
          />
          <Line 
            type="monotone" 
            dataKey="price" 
            stroke="hsl(var(--primary))" 
            strokeWidth={2}
            dot={false}
            animationDuration={300}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
