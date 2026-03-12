import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { TOKENS, TOTAL_PORTFOLIO_VALUE, PORTFOLIO_CHANGE_24H, NETWORKS } from "@/data/mock";
import { ArrowUpRight, ArrowDownLeft, CreditCard, ArrowLeftRight, ChevronDown, Bell } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import BottomNav from "@/components/BottomNav";

const Dashboard = () => {
  const navigate = useNavigate();
  const [network, setNetwork] = useState('all');
  const isPositive = PORTFOLIO_CHANGE_24H >= 0;

  const filteredTokens = network === 'all'
    ? TOKENS
    : TOKENS.filter(t => t.chain.toLowerCase().includes(network));

  const quickActions = [
    { icon: ArrowUpRight, label: 'Send', path: '/send', color: 'bg-primary/10 text-primary' },
    { icon: ArrowDownLeft, label: 'Receive', path: '/receive', color: 'bg-success/10 text-success' },
    { icon: CreditCard, label: 'Buy', path: '/buy', color: 'bg-accent/10 text-accent' },
    { icon: ArrowLeftRight, label: 'Swap', path: '/swap', color: 'bg-warning/10 text-warning' },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-0 h-80 w-80 rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute top-1/3 -left-40 h-60 w-60 rounded-full bg-accent/10 blur-[100px]" />
      </div>

      {/* Header */}
      <div className="relative z-10 px-6 pt-6 pb-2 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Good morning 👋</p>
          <h1 className="font-display text-lg font-semibold text-foreground">My Wallet</h1>
        </div>
        <div className="flex items-center gap-2">
          <Select value={network} onValueChange={setNetwork}>
            <SelectTrigger className="h-8 w-auto gap-1 rounded-full border-border bg-secondary/50 px-3 text-xs text-foreground">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card border-border">
              <SelectItem value="all">All Chains</SelectItem>
              {NETWORKS.map(n => (
                <SelectItem key={n.id} value={n.id}>{n.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <button className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary/50">
            <Bell className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Portfolio Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 mx-6 mt-4 glass-card rounded-2xl p-6"
      >
        <p className="text-sm text-muted-foreground mb-1">Total Balance</p>
        <h2 className="font-display text-4xl font-bold text-foreground mb-1">
          ${TOTAL_PORTFOLIO_VALUE.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </h2>
        <div className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${isPositive ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
          {isPositive ? '+' : ''}{PORTFOLIO_CHANGE_24H.toFixed(2)}% 24h
        </div>
      </motion.div>

      {/* Quick Actions */}
      <div className="relative z-10 mx-6 mt-6 grid grid-cols-4 gap-3">
        {quickActions.map((action, i) => (
          <motion.button
            key={action.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.05 }}
            onClick={() => navigate(action.path)}
            className="flex flex-col items-center gap-2"
          >
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${action.color}`}>
              <action.icon className="h-5 w-5" />
            </div>
            <span className="text-xs font-medium text-muted-foreground">{action.label}</span>
          </motion.button>
        ))}
      </div>

      {/* Token List */}
      <div className="relative z-10 mx-6 mt-8">
        <h3 className="mb-3 font-display text-sm font-semibold text-muted-foreground uppercase tracking-wider">Assets</h3>
        <div className="space-y-2">
          {filteredTokens.map((token, i) => (
            <motion.div
              key={token.symbol}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.04 }}
              className="glass-card flex items-center justify-between rounded-xl p-4 cursor-pointer hover:bg-secondary/30 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full text-lg" style={{ background: `hsl(${token.color} / 0.15)`, color: `hsl(${token.color})` }}>
                  {token.icon}
                </div>
                <div>
                  <p className="font-medium text-foreground">{token.symbol}</p>
                  <p className="text-xs text-muted-foreground">{token.chain}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium text-foreground">${token.usdValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                <p className="text-xs text-muted-foreground">{token.balance} {token.symbol}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default Dashboard;
