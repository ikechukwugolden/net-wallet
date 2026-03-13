import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { TRANSACTIONS } from "@/data/mock";
import { ArrowLeft, ArrowUpRight, ArrowDownLeft, ArrowLeftRight, CreditCard } from "lucide-react";
import BottomNav from "@/components/BottomNav";

const TYPE_CONFIG = {
  sent: { icon: ArrowUpRight, color: 'text-destructive', bg: 'bg-destructive/10', label: 'Sent' },
  received: { icon: ArrowDownLeft, color: 'text-success', bg: 'bg-success/10', label: 'Received' },
  swapped: { icon: ArrowLeftRight, color: 'text-warning', bg: 'bg-warning/10', label: 'Swapped' },
  bought: { icon: CreditCard, color: 'text-primary', bg: 'bg-primary/10', label: 'Bought' },
};

const STATUS_STYLE = {
  completed: 'bg-success/10 text-success',
  pending: 'bg-warning/10 text-warning',
  failed: 'bg-destructive/10 text-destructive',
};

const History = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<string>('all');

  const filtered = filter === 'all' ? TRANSACTIONS : TRANSACTIONS.filter(t => t.type === filter);

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="relative z-10 px-6 pt-6">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="text-muted-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-display text-xl font-bold text-foreground">Transaction History</h1>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {['all', 'sent', 'received', 'swapped', 'bought'].map(f => (
            <motion.button
              key={f}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFilter(f)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium capitalize transition-all ${
                filter === f ? 'gradient-primary text-primary-foreground shadow-lg shadow-primary/20' : 'bg-secondary/50 text-muted-foreground hover:bg-secondary/80'
              }`}
            >
              {f}
            </motion.button>
          ))}
        </div>

        {/* Transactions */}
        <div className="space-y-2">
          {filtered.map((tx, i) => {
            const config = TYPE_CONFIG[tx.type];
            const Icon = config.icon;
            return (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ scale: 1.01, x: 4 }}
                className="glass-card flex items-center justify-between rounded-2xl p-4 cursor-pointer hover:bg-secondary/20 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full ${config.bg}`}>
                    <Icon className={`h-5 w-5 ${config.color}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-foreground text-sm">{config.label} {tx.token}</p>
                      {tx.toToken && <span className="text-xs text-muted-foreground">→ {tx.toToken}</span>}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground">{tx.chain}</span>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs text-muted-foreground">{tx.date}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-semibold ${tx.type === 'sent' ? 'text-destructive' : 'text-success'}`}>
                    {tx.type === 'sent' ? '-' : '+'}{tx.amount} {tx.token}
                  </p>
                  <span className={`inline-block mt-1 rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${STATUS_STYLE[tx.status]}`}>
                    {tx.status}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default History;
