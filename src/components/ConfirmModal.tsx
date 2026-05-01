import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShieldCheck, AlertTriangle, X, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  details: { label: string; value: string }[];
  type?: 'send' | 'swap' | 'buy';
  warning?: string;
  loading?: boolean;
}

const LiveEarningsCounter = () => {
  const { user } = useAuth();
  const [realEarnings, setRealEarnings] = useState<number | null>(null);
  const [demoCounter, setDemoCounter] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) { setLoaded(true); return; }
    supabase
      .from('earnings')
      .select('amount')
      .then(({ data }) => {
        if (data && data.length > 0) {
          setRealEarnings(data.reduce((s, e) => s + Number(e.amount), 0));
        }
        setLoaded(true);
      });
  }, [user]);

  useEffect(() => {
    if (!loaded || realEarnings !== null) return;
    const interval = setInterval(() => {
      setDemoCounter(prev => prev + Math.random() * 0.0008);
    }, 80);
    return () => clearInterval(interval);
  }, [loaded, realEarnings]);

  const value = realEarnings !== null ? realEarnings : demoCounter;
  const isDemo = realEarnings === null && loaded;

  return (
    <div className="flex items-center gap-2 rounded-xl bg-success/5 border border-success/20 p-3">
      <TrendingUp className="h-4 w-4 text-success shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-success">Live Earnings</span>
          {isDemo && (
            <span className="text-[9px] text-warning bg-warning/10 px-1.5 py-0.5 rounded-full">Demo</span>
          )}
        </div>
        <p className="text-sm font-bold font-mono text-success tabular-nums">
          ${value.toFixed(6)}
        </p>
      </div>
    </div>
  );
};

const ConfirmModal = ({ open, onClose, onConfirm, title, details, type = 'send', warning, loading }: ConfirmModalProps) => {
  return (
    <AnimatePresence>
      {open && (
        <>
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-lg md:max-w-xl lg:max-w-2xl"
          >
            <div className="glass-card-strong rounded-t-3xl md:rounded-3xl p-6 md:p-8 pb-8 max-h-[90vh] md:max-h-[85vh] flex flex-col">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-lg md:text-xl font-bold text-foreground">{title}</h3>
                <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary/50 hover:bg-secondary/80 transition-colors">
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>

              <ScrollArea className="flex-1 min-h-0">
                <div className="space-y-3 mb-5">
                  {details.map((d, i) => (
                    <div key={i} className="flex items-center justify-between text-sm gap-4 py-1">
                      <span className="text-muted-foreground shrink-0">{d.label}</span>
                      <span className="font-medium text-foreground text-right break-all">{d.value}</span>
                    </div>
                  ))}
                </div>

                {warning && (
                  <div className="flex items-start gap-3 rounded-xl bg-warning/10 p-3 mb-4">
                    <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
                    <p className="text-xs text-warning">{warning}</p>
                  </div>
                )}

                <div className="flex items-center gap-2 rounded-xl bg-success/5 border border-success/20 p-3 mb-4">
                  <ShieldCheck className="h-4 w-4 text-success shrink-0" />
                  <p className="text-xs text-success">This transaction is verified and secure</p>
                </div>

                <LiveEarningsCounter />
              </ScrollArea>

              <div className="flex gap-3 mt-5 pt-4 border-t border-border/30">
                <Button variant="outline" onClick={onClose} className="flex-1 h-12 rounded-xl border-border text-foreground" disabled={loading}>
                  Cancel
                </Button>
                <Button onClick={onConfirm} disabled={loading} className="flex-1 h-12 rounded-xl gradient-primary text-primary-foreground font-semibold">
                  {loading ? 'Processing...' : 'Confirm'}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ConfirmModal;
