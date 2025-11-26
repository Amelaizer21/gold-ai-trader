import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { PriceTicker } from "@/components/PriceTicker";
import { PriceChart } from "@/components/PriceChart";
import { SignalFeed } from "@/components/SignalFeed";
import { PerformanceMetrics } from "@/components/PerformanceMetrics";
import { TradePanel } from "@/components/TradePanel";
import { Activity, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [entryPoint, setEntryPoint] = useState<number>();
  const [stopLoss, setStopLoss] = useState<number>(4120);
  const [takeProfit, setTakeProfit] = useState<number>(4150);
  const [timeframe, setTimeframe] = useState<string>("1m");
  const [entryType, setEntryType] = useState<"buy" | "sell" | null>(null);
  const [userEmail, setUserEmail] = useState<string>("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user?.email) {
        setUserEmail(session.user.email);
      }
    });
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Signed out",
      description: "You have been signed out successfully.",
    });
    navigate("/auth");
  };
  
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity className="w-8 h-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-foreground">XAUUSD Trading Terminal</h1>
                <p className="text-sm text-muted-foreground">AI-Powered Live Trading Platform</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2">
                <div className="px-3 py-1 bg-success/20 text-success rounded-full text-sm font-medium">
                  LIVE
                </div>
                <div className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm">
                  Paper Mode
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground hidden md:inline">{userEmail}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSignOut}
                  className="gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Price Ticker */}
        <PriceTicker symbol="XAUUSD" />

        {/* Performance Metrics */}
        <PerformanceMetrics />

        {/* Chart and Signals Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart - Takes 2 columns */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-foreground">Live Price Chart</h2>
                <div className="flex gap-2">
                  {["1m", "5m", "15m", "1h", "4h", "1d"].map((tf) => (
                    <button
                      key={tf}
                      onClick={() => setTimeframe(tf)}
                      className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                        timeframe === tf
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>
              <PriceChart 
                entryPoint={entryPoint}
                stopLoss={stopLoss}
                takeProfit={takeProfit}
                timeframe={timeframe}
                entryType={entryType}
              />
            </div>
            <TradePanel 
              onStopLossChange={setStopLoss}
              onTakeProfitChange={setTakeProfit}
              onTrade={(type) => {
                setEntryPoint(4134); // In real app, use current market price
                setEntryType(type);
              }}
            />
          </div>

          {/* Signal Feed - Takes 1 column */}
          <div className="space-y-4">
            <SignalFeed />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
