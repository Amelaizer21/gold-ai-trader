import { Card } from "@/components/ui/card";
import { TrendingUp, DollarSign, Target, Activity } from "lucide-react";

interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  change?: string;
  positive?: boolean;
}

const MetricCard = ({ icon, label, value, change, positive }: MetricCardProps) => (
  <Card className="p-4">
    <div className="flex items-start justify-between">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-muted-foreground">
          {icon}
          <span className="text-sm font-medium">{label}</span>
        </div>
        <div className="text-2xl font-bold text-foreground">{value}</div>
        {change && (
          <div className={`text-sm font-medium ${positive ? "text-success" : "text-destructive"}`}>
            {change}
          </div>
        )}
      </div>
    </div>
  </Card>
);

export const PerformanceMetrics = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <MetricCard
        icon={<DollarSign className="w-4 h-4" />}
        label="Portfolio Value"
        value="$50,000"
        change="+$2,450 (5.1%)"
        positive={true}
      />
      <MetricCard
        icon={<TrendingUp className="w-4 h-4" />}
        label="Win Rate"
        value="68.5%"
        change="+2.3%"
        positive={true}
      />
      <MetricCard
        icon={<Target className="w-4 h-4" />}
        label="Active Trades"
        value="3"
      />
      <MetricCard
        icon={<Activity className="w-4 h-4" />}
        label="Avg. Return"
        value="2.4%"
        change="+0.5%"
        positive={true}
      />
    </div>
  );
};
