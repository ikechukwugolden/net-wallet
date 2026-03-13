import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { TOKENS, TOTAL_PORTFOLIO_VALUE, PORTFOLIO_CHANGE_24H, NETWORKS, MOCK_WALLET_ADDRESS } from "@/data/mock";
import { ArrowUpRight, ArrowDownLeft, CreditCard, ArrowLeftRight, ChevronDown, Bell, Copy, Check } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import TokenIcon from "@/components/TokenIcon";
import BottomNav from "@/components/BottomNav";
import { toast } from "sonner";

const Dashboard = () => {
  const navigate = useNavigate();
  const [network, setNetwork] = useState('all');
  const [copied, setCopied] = useState(false);
  const isPositive = PORTFOLIO_CHANGE_24H >= 0;

  const filteredTokens = network === 'all'
    ? TOKENS
    : TOKENS.filter(t => t.chain.toLowerCase().includes(network));

  const quickActions = [
    { icon: ArrowUpRight, label: 'Send', path: '/send', gradient: 'from-primary/20 to-primary/5', iconColor: 'text-primary' },
    { icon: ArrowDownLeft, label: 'Receive', path: '/receive', gradient: 'from-success/20 to-success/5', iconColor: 'text-success' },
    { icon: CreditCard, label: 'Buy', path: '/buy', gradient: 'from-accent/20 to-accent/5', iconColor: 'text-accent' },
    { icon: ArrowLeftRight, label: 'Swap', path: '/swap', gradient: 'from-warning/20 to-warning/5', iconColor: 'text-warning' },
  ];

  const shortAddress = `${MOCK_WALLET_ADDRESS.slice(0, 6)}...${MOCK_WALLET_ADDRESS.slice(-4)}`;

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(MOCK_WALLET_ADDRESS);
    setCopied(true);
    toast.success("Address copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Animated background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div
          animate={{ opacity: [0.08, 0.15, 0.08] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute -top-40 right-0 h-[400px] w-[400px] rounded-full bg-primary/20 blur-[150px]"
        />
        <motion.div
          animate={{ opacity: [0.05, 0.12, 0.05] }}
          transition={{ duration: 5, repeat: Infinity, delay: 1.5 }}
          className="absolute top-1/3 -left-40 h-[300px] w-[300px] rounded-full bg-accent/15 blur-[120px]"
        />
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
          <button className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary/50 hover:bg-secondary/80 transition-colors">
            <Bell className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Portfolio Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 mx-6 mt-4 overflow-hidden rounded-3xl"
      >
        <div className="glass-card gradient-border rounded-3xl p-6 relative overflow-hidden">
          {/* Subtle inner glow */}
          <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-primary/10 blur-[60px] pointer-events-none" />

          {/* Wallet Address */}
          <button
            onClick={handleCopyAddress}
            className="flex items-center gap-2 rounded-full bg-secondary/50 px-3 py-1 mb-4 w-fit hover:bg-secondary/80 transition-colors"
          >
            <span className="text-xs font-mono text-muted-foreground">{shortAddress}</span>
            {copied ? <Check className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3 text-muted-foreground" />}
          </button>

          <p className="text-sm text-muted-foreground mb-1">Total Balance</p>
          <motion.h2
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="font-display text-4xl font-bold text-foreground mb-2"
          >
            ${TOTAL_PORTFOLIO_VALUE.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </motion.h2>
          <div className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${isPositive ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
            {isPositive ? '↑' : '↓'} {isPositive ? '+' : ''}{PORTFOLIO_CHANGE_24H.toFixed(2)}% (24h)
          </div>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <div className="relative z-10 mx-6 mt-6 grid grid-cols-4 gap-3">
        {quickActions.map((action, i) => (
          <motion.button
            key={action.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.06 }}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(action.path)}
            className="flex flex-col items-center gap-2"
          >
            <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${action.gradient} shadow-lg`}>
              <action.icon className={`h-5 w-5 ${action.iconColor}`} />
            </div>
            <span className="text-xs font-medium text-muted-foreground">{action.label}</span>
          </motion.button>
        ))}
      </div>

      {/* Token List */}
      <div className="relative z-10 mx-6 mt-8">
        <h3 className="mb-4 font-display text-sm font-semibold text-muted-foreground uppercase tracking-wider">Assets</h3>
        <div className="space-y-2">
          {filteredTokens.map((token, i) => (
            <motion.div
              key={token.symbol}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.04 }}
              whileHover={{ scale: 1.01, x: 4 }}
              className="glass-card flex items-center justify-between rounded-2xl p-4 cursor-pointer hover:bg-secondary/20 transition-all duration-200"
            >
              <div className="flex items-center gap-3">
                <TokenIcon symbol={token.symbol} color={token.color} animate />
                <div>
                  <p className="font-semibold text-foreground">{token.name}</p>
                  <p className="text-xs text-muted-foreground">{token.chain}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-foreground">${token.usdValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                <div className="flex items-center justify-end gap-1">
                  <p className="text-xs text-muted-foreground">{token.balance} {token.symbol}</p>
                  <span className={`text-[10px] font-medium ${token.change24h >= 0 ? 'text-success' : 'text-destructive'}`}>
                    {token.change24h >= 0 ? '+' : ''}{token.change24h.toFixed(1)}%
                  </span>
                </div>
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
