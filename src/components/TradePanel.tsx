import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

interface TradePanelProps {
  onStopLossChange?: (value: number) => void;
  onTakeProfitChange?: (value: number) => void;
  onTrade?: (type: "buy" | "sell") => void;
}

export const TradePanel = ({ onStopLossChange, onTakeProfitChange, onTrade }: TradePanelProps) => {
  const [amount, setAmount] = useState("100");
  const [stopLoss, setStopLoss] = useState("2640.00");
  const [takeProfit, setTakeProfit] = useState("2650.00");
  const { toast } = useToast();

  useEffect(() => {
    onStopLossChange?.(parseFloat(stopLoss));
  }, [stopLoss, onStopLossChange]);

  useEffect(() => {
    onTakeProfitChange?.(parseFloat(takeProfit));
  }, [takeProfit, onTakeProfitChange]);

  const handleTrade = (type: "buy" | "sell") => {
    toast({
      title: `${type.toUpperCase()} Order Placed`,
      description: `Paper trade order for ${amount} lots at current market price`,
    });
    onTrade?.(type);
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Paper Trading</h3>
      <Tabs defaultValue="market" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="market">Market</TabsTrigger>
          <TabsTrigger value="limit">Limit</TabsTrigger>
        </TabsList>
        <TabsContent value="market" className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Lots</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.01"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="stoploss">Stop Loss</Label>
            <Input
              id="stoploss"
              type="number"
              value={stopLoss}
              onChange={(e) => setStopLoss(e.target.value)}
              placeholder="2640.00"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="takeprofit">Take Profit</Label>
            <Input
              id="takeprofit"
              type="number"
              value={takeProfit}
              onChange={(e) => setTakeProfit(e.target.value)}
              placeholder="2650.00"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <Button 
              onClick={() => handleTrade("buy")} 
              className="bg-success hover:bg-success/90 text-success-foreground"
            >
              BUY
            </Button>
            <Button 
              onClick={() => handleTrade("sell")}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            >
              SELL
            </Button>
          </div>
        </TabsContent>
        <TabsContent value="limit" className="space-y-4 mt-4">
          <div className="text-sm text-muted-foreground text-center py-8">
            Limit orders coming soon
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  );
};
