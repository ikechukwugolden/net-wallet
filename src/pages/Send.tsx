import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TOKENS } from "@/data/mock";
import { ArrowLeft, ChevronDown, Scan } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { toast } from "sonner";

const Send = () => {
  const navigate = useNavigate();
  const [selectedToken, setSelectedToken] = useState(TOKENS[0]);
  const [address, setAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [showTokens, setShowTokens] = useState(false);

  const usdValue = parseFloat(amount || '0') * (selectedToken.usdValue / selectedToken.balance);

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-20 h-80 w-80 rounded-full bg-primary/10 blur-[120px]" />
      </div>

      <div className="relative z-10 px-6 pt-6">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="text-muted-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-display text-xl font-bold text-foreground">Send</h1>
        </div>

        {/* Token Selector */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-5 mb-4">
          <p className="text-sm text-muted-foreground mb-3">Token</p>
          <button onClick={() => setShowTokens(!showTokens)} className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full text-lg" style={{ background: `hsl(${selectedToken.color} / 0.15)`, color: `hsl(${selectedToken.color})` }}>
                {selectedToken.icon}
              </div>
              <div className="text-left">
                <p className="font-medium text-foreground">{selectedToken.symbol}</p>
                <p className="text-xs text-muted-foreground">Balance: {selectedToken.balance} {selectedToken.symbol}</p>
              </div>
            </div>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </button>
          {showTokens && (
            <div className="mt-3 space-y-1 border-t border-border pt-3">
              {TOKENS.map(t => (
                <button key={t.symbol} onClick={() => { setSelectedToken(t); setShowTokens(false); }}
                  className="flex items-center gap-3 w-full rounded-lg px-3 py-2 hover:bg-secondary/50 transition-colors">
                  <span className="text-lg" style={{ color: `hsl(${t.color})` }}>{t.icon}</span>
                  <span className="text-sm font-medium text-foreground">{t.symbol}</span>
                  <span className="text-xs text-muted-foreground ml-auto">{t.balance}</span>
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Recipient */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass-card rounded-2xl p-5 mb-4">
          <p className="text-sm text-muted-foreground mb-3">Recipient Address</p>
          <div className="flex items-center gap-2">
            <Input
              placeholder="0x... or ENS name"
              value={address}
              onChange={e => setAddress(e.target.value)}
              className="border-none bg-secondary/50 text-foreground placeholder:text-muted-foreground/40 rounded-xl h-12"
            />
            <button className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary/50">
              <Scan className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>
        </motion.div>

        {/* Amount */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card rounded-2xl p-5 mb-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-muted-foreground">Amount</p>
            <button onClick={() => setAmount(String(selectedToken.balance))} className="text-xs font-medium text-primary">MAX</button>
          </div>
          <Input
            type="number"
            placeholder="0.00"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            className="border-none bg-transparent text-3xl font-display font-bold text-foreground placeholder:text-muted-foreground/30 p-0 h-auto focus-visible:ring-0 mb-1"
          />
          <p className="text-sm text-muted-foreground">≈ ${usdValue.toFixed(2)} USD</p>
        </motion.div>

        {/* Fee Estimate */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card rounded-2xl p-5 mb-6">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Estimated Gas Fee</span>
            <span className="text-foreground">~$2.35</span>
          </div>
          <div className="flex justify-between text-sm mt-1">
            <span className="text-muted-foreground">Estimated Time</span>
            <span className="text-foreground">~15 seconds</span>
          </div>
        </motion.div>

        <Button
          className="w-full gradient-primary h-13 rounded-xl text-base font-semibold text-primary-foreground"
          disabled={!address || !amount}
          onClick={() => toast.success(`Sent ${amount} ${selectedToken.symbol}!`)}
        >
          Send {selectedToken.symbol}
        </Button>
      </div>

      <BottomNav />
    </div>
  );
};

export default Send;
