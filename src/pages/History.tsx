import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowUpRight, ArrowDownLeft, ArrowLeftRight, ExternalLink, Copy } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { getNetworkById } from "@/lib/networks";
import { toast } from "sonner";

const TYPE_CONFIG: Record<string, { icon: any; color: string; bg: string; label: string }> = {
  send: { icon: ArrowUpRight, color: 'text-destructive', bg: 'bg-destructive/10', label: 'Sent' },
  receive: { icon: ArrowDownLeft, color: 'text-success', bg: 'bg-success/10', label: 'Received' },
  swap: { icon: ArrowLeftRight, color: 'text-warning', bg: 'bg-warning/10', label: 'Swapped' },
};

const STATUS_STYLE: Record<string, string> = {
  completed: 'bg-success/10 text-success',
  pending: 'bg-warning/10 text-warning',
  failed: 'bg-destructive/10 text-destructive',
};

interface Transaction {
  id: string;
  type: string;
  token: string;
  amount: number;
  network: string;
  status: string;
  to_address: string | null;
  from_address: string | null;
  tx_hash: string | null;
  created_at: string;
}

const History = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [filter, setFilter] = useState<string>('all');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [openTxId, setOpenTxId] = useState<string | null>(null);

  const explorerTxUrl = (network: string, hash: string) => {
    const net = getNetworkById(network);
    if (!net) return null;
    if (network === 'bitcoin') return `${net.explorerUrl}/tx/${hash}`;
    return `${net.explorerUrl}/tx/${hash}`;
  };

  const copy = (v: string, label = 'Copied') => {
    navigator.clipboard.writeText(v);
    toast.success(label);
  };

  useEffect(() => {
    if (!user) return;
    const fetchTx = async () => {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);
      if (data) setTransactions(data as Transaction[]);
      setLoading(false);
    };
    fetchTx();
  }, [user]);

  const filtered = filter === 'all' ? transactions : transactions.filter(t => t.type === filter);

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="relative z-10 px-6 pt-6">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="text-muted-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-display text-xl font-bold text-foreground">Transaction History</h1>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {['all', 'send', 'receive', 'swap'].map(f => (
            <motion.button
              key={f}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFilter(f)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium capitalize transition-all ${
                filter === f ? 'gradient-primary text-primary-foreground' : 'bg-secondary/50 text-muted-foreground hover:bg-secondary/80'
              }`}
            >
              {f}
            </motion.button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="h-8 w-8 rounded-full gradient-primary animate-spin mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">Loading transactions...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No transactions yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((tx, i) => {
              const config = TYPE_CONFIG[tx.type] || TYPE_CONFIG.send;
              const Icon = config.icon;
              const open = openTxId === tx.id;
              const url = tx.tx_hash ? explorerTxUrl(tx.network, tx.tx_hash) : null;
              return (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="glass-card rounded-2xl"
                >
                  <button
                    onClick={() => setOpenTxId(open ? null : tx.id)}
                    className="w-full flex items-center justify-between p-4 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-full ${config.bg}`}>
                        <Icon className={`h-5 w-5 ${config.color}`} />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground text-sm">{config.label} {tx.token}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-muted-foreground">{tx.network}</span>
                          <span className="text-xs text-muted-foreground">•</span>
                          <span className="text-xs text-muted-foreground">{new Date(tx.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-semibold ${tx.type === 'send' ? 'text-destructive' : 'text-success'}`}>
                        {tx.type === 'send' ? '-' : '+'}{tx.amount} {tx.token}
                      </p>
                      <span className={`inline-block mt-1 rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${STATUS_STYLE[tx.status] || ''}`}>
                        {tx.status}
                      </span>
                    </div>
                  </button>

                  {open && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="border-t border-border/40 px-4 py-3 space-y-2 text-xs"
                    >
                      {tx.from_address && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-muted-foreground">From</span>
                          <button onClick={() => copy(tx.from_address!, 'Address copied')} className="font-mono text-foreground truncate max-w-[60%] flex items-center gap-1">
                            <span className="truncate">{tx.from_address}</span>
                            <Copy className="h-3 w-3 text-muted-foreground shrink-0" />
                          </button>
                        </div>
                      )}
                      {tx.to_address && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-muted-foreground">To</span>
                          <button onClick={() => copy(tx.to_address!, 'Address copied')} className="font-mono text-foreground truncate max-w-[60%] flex items-center gap-1">
                            <span className="truncate">{tx.to_address}</span>
                            <Copy className="h-3 w-3 text-muted-foreground shrink-0" />
                          </button>
                        </div>
                      )}
                      {tx.tx_hash && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-muted-foreground">Tx hash</span>
                          <button onClick={() => copy(tx.tx_hash!, 'Hash copied')} className="font-mono text-foreground truncate max-w-[60%] flex items-center gap-1">
                            <span className="truncate">{tx.tx_hash}</span>
                            <Copy className="h-3 w-3 text-muted-foreground shrink-0" />
                          </button>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-muted-foreground">Time</span>
                        <span className="text-foreground">{new Date(tx.created_at).toLocaleString()}</span>
                      </div>
                      {url && (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-primary text-xs font-medium hover:underline"
                        >
                          View on explorer <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
};

export default History;
