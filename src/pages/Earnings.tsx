import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, TrendingUp, DollarSign } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const Earnings = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [realEarnings, setRealEarnings] = useState<number | null>(null);
  const [demoCounter, setDemoCounter] = useState(0);
  const [loading, setLoading] = useState(true);

  // Fetch real earnings
  useEffect(() => {
    if (!user) return;
    const fetchEarnings = async () => {
      const { data } = await supabase
        .from('earnings')
        .select('amount')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (data && data.length > 0) {
        const total = data.reduce((sum, e) => sum + Number(e.amount), 0);
        setRealEarnings(total);
      }
      setLoading(false);
    };
    fetchEarnings();
  }, [user]);

  // Animated demo counter (only when no real data)
  useEffect(() => {
    if (realEarnings !== null) return;
    if (loading) return;
    const interval = setInterval(() => {
      setDemoCounter(prev => prev + Math.random() * 0.001);
    }, 100);
    return () => clearInterval(interval);
  }, [realEarnings, loading]);

  const displayEarnings = realEarnings !== null ? realEarnings : demoCounter;
  const isDemo = realEarnings === null && !loading;

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div animate={{ opacity: [0.05, 0.15, 0.05] }} transition={{ duration: 4, repeat: Infinity }} className="absolute -top-40 right-0 h-80 w-80 rounded-full bg-success/10 blur-[120px]" />
      </div>

      <div className="relative z-10 px-6 pt-6">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="text-muted-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-display text-xl font-bold text-foreground">Earnings</h1>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card gradient-border rounded-3xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-success/10">
              <DollarSign className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Earnings</p>
              {isDemo && <span className="text-[10px] text-warning bg-warning/10 px-2 py-0.5 rounded-full">Demo Mode</span>}
            </div>
          </div>
          <motion.p
            key={displayEarnings.toFixed(8)}
            className="font-display text-4xl font-bold text-success"
          >
            ${displayEarnings.toFixed(6)}
          </motion.p>
          {isDemo && (
            <p className="text-xs text-muted-foreground mt-2">
              Showing simulated earnings. Real data will appear after the first transaction.
            </p>
          )}
        </motion.div>

        <div className="glass-card rounded-2xl p-5 mb-4">
          <h3 className="font-medium text-foreground mb-3 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" /> Revenue Sources
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Transaction Fees (0.5%)</span>
              <span className="text-foreground">Active</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Swap Fees (0.5%)</span>
              <span className="text-foreground">Active</span>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="font-medium text-foreground mb-3">How Earnings Work</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            NexWallet charges a 0.5% fee on transactions and swaps. Fees are collected automatically
            and sent to the owner wallet. All earnings are tracked in real-time.
          </p>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default Earnings;
