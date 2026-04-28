import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, ArrowDownLeft, CreditCard, ArrowLeftRight, Bell, Copy, Check, RefreshCw, Shield, Key, Link2, EyeOff, Sparkles, Info } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import TokenIcon from "@/components/TokenIcon";
import BottomNav from "@/components/BottomNav";
import UnlockScreen from "@/components/UnlockScreen";
import AccountSwitcher from "@/components/AccountSwitcher";
import { toast } from "sonner";
import { useWallet } from "@/contexts/WalletContext";
import { useAuth } from "@/contexts/AuthContext";
import { SUPPORTED_NETWORKS } from "@/lib/networks";
import { hasStoredWallet, hasStoredVault } from "@/lib/wallet";

const Dashboard = () => {
  const navigate = useNavigate();
  const { wallet, address, isLocked, balances, selectedNetwork, setSelectedNetwork, refreshBalances, isLoading } = useWallet();
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);

  // Show unlock screen if wallet is locked
  if (isLocked && (hasStoredWallet() || hasStoredVault())) {
    return <UnlockScreen />;
  }

  const currentNetwork = SUPPORTED_NETWORKS.find(n => n.id === selectedNetwork);
  const currentBalance = balances[selectedNetwork] || '0';
  const balanceNum = parseFloat(currentBalance);
  const shortAddress = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : '';

  const handleCopyAddress = () => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopied(true);
    toast.success("Address copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const quickActions = [
    { icon: ArrowUpRight, label: 'Send', path: '/send', gradient: 'from-primary/20 to-primary/5', iconColor: 'text-primary' },
    { icon: ArrowDownLeft, label: 'Receive', path: '/receive', gradient: 'from-success/20 to-success/5', iconColor: 'text-success' },
    { icon: CreditCard, label: 'Buy', path: '/buy', gradient: 'from-accent/20 to-accent/5', iconColor: 'text-accent' },
    { icon: ArrowLeftRight, label: 'Swap', path: '/swap', gradient: 'from-warning/20 to-warning/5', iconColor: 'text-warning' },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div animate={{ opacity: [0.08, 0.15, 0.08] }} transition={{ duration: 4, repeat: Infinity }} className="absolute -top-40 right-0 h-[400px] w-[400px] rounded-full bg-primary/20 blur-[150px]" />
        <motion.div animate={{ opacity: [0.05, 0.12, 0.05] }} transition={{ duration: 5, repeat: Infinity, delay: 1.5 }} className="absolute top-1/3 -left-40 h-[300px] w-[300px] rounded-full bg-accent/15 blur-[120px]" />
      </div>

      <div className="relative z-10 px-6 pt-6 pb-2 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Welcome 👋</p>
          <h1 className="font-display text-lg font-semibold text-foreground">My Wallet</h1>
        </div>
        <div className="flex items-center gap-2">
          <AccountSwitcher />
          <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
            <SelectTrigger className="h-8 w-auto gap-1 rounded-full border-border bg-secondary/50 px-3 text-xs text-foreground">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card border-border">
              {SUPPORTED_NETWORKS.map(n => (
                <SelectItem key={n.id} value={n.id}>{n.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <button onClick={() => refreshBalances()} className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary/50 hover:bg-secondary/80 transition-colors">
            <RefreshCw className={`h-4 w-4 text-muted-foreground ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 mx-6 mt-4 overflow-hidden rounded-3xl">
        <div className="glass-card gradient-border rounded-3xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-primary/10 blur-[60px] pointer-events-none" />

          <button onClick={handleCopyAddress} className="flex items-center gap-2 rounded-full bg-secondary/50 px-3 py-1 mb-4 w-fit hover:bg-secondary/80 transition-colors">
            <span className="text-xs font-mono text-muted-foreground">{shortAddress}</span>
            {copied ? <Check className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3 text-muted-foreground" />}
          </button>

          <p className="text-sm text-muted-foreground mb-1">{currentNetwork?.symbol} Balance</p>
          <motion.h2 initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="font-display text-4xl font-bold text-foreground mb-2">
            {balanceNum.toFixed(6)} {currentNetwork?.symbol}
          </motion.h2>
          {isLoading && <p className="text-xs text-muted-foreground animate-pulse">Fetching balance...</p>}
        </div>
      </motion.div>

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

      {!isLoading && balanceNum === 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="relative z-10 mx-6 mt-6 glass-card rounded-2xl p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground mb-1">Your wallet is empty</p>
              <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                Add funds to start using NetWallet. You can buy crypto with cash, receive from another wallet, or trade peer-to-peer.
              </p>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => navigate('/buy')} className="text-xs font-medium px-3 py-1.5 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors">Buy crypto</button>
                <button onClick={() => navigate('/receive')} className="text-xs font-medium px-3 py-1.5 rounded-full bg-success/10 text-success hover:bg-success/20 transition-colors">Receive</button>
                <button onClick={() => navigate('/p2p')} className="text-xs font-medium px-3 py-1.5 rounded-full bg-accent/10 text-accent hover:bg-accent/20 transition-colors">P2P trade</button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <div className="relative z-10 mx-6 mt-8">
        <h3 className="mb-4 font-display text-sm font-semibold text-muted-foreground uppercase tracking-wider">Assets on {currentNetwork?.name}</h3>
        <div className="space-y-2">
          {currentNetwork?.tokens.map((token, i) => (
            <motion.div
              key={token.symbol}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.04 }}
              className="glass-card flex items-center justify-between rounded-2xl p-4"
            >
              <div className="flex items-center gap-3">
                <TokenIcon symbol={token.symbol} color="217 91% 60%" animate />
                <div>
                  <p className="font-semibold text-foreground">{token.name}</p>
                  <p className="text-xs text-muted-foreground">{token.symbol}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-foreground">
                  {token.address ? '—' : `${balanceNum.toFixed(6)}`}
                </p>
                <p className="text-xs text-muted-foreground">{token.symbol}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="relative z-10 mx-6 mt-8">
        <h3 className="mb-3 font-display text-sm font-semibold text-muted-foreground uppercase tracking-wider">Security & Transparency</h3>
        <div className="glass-card rounded-2xl p-4 space-y-3">
          {[
            { icon: Shield, text: "NetWallet is a non-custodial platform" },
            { icon: Key, text: "You retain full control of your wallet" },
            { icon: EyeOff, text: "No private keys or recovery phrases are stored" },
            { icon: Link2, text: "All transactions occur on-chain" },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-success/10">
                <item.icon className="h-4 w-4 text-success" />
              </div>
              <p className="text-xs text-foreground/80 leading-relaxed">{item.text}</p>
            </div>
          ))}
          <p className="text-[10px] text-muted-foreground/70 leading-relaxed pt-2 border-t border-border/40">
            NetWallet is a non-custodial interface that enables you to interact with blockchain networks. We do not hold or control user funds.
          </p>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default Dashboard;
