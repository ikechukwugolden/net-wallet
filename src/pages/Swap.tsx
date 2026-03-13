import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TOKENS } from "@/data/mock";
import { ArrowLeft, ArrowDownUp, ChevronDown, Zap, Route } from "lucide-react";
import TokenIcon from "@/components/TokenIcon";
import ConfirmModal from "@/components/ConfirmModal";
import BottomNav from "@/components/BottomNav";
import { toast } from "sonner";

const Swap = () => {
  const navigate = useNavigate();
  const [fromToken, setFromToken] = useState(TOKENS[0]);
  const [toToken, setToToken] = useState(TOKENS[3]);
  const [amount, setAmount] = useState('');
  const [showFrom, setShowFrom] = useState(false);
  const [showTo, setShowTo] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const rate = (fromToken.usdValue / fromToken.balance) / (toToken.usdValue / toToken.balance);
  const outputAmount = parseFloat(amount || '0') * rate;
  const isCrossChain = fromToken.chain !== toToken.chain;

  const handleFlip = () => {
    const temp = fromToken;
    setFromToken(toToken);
    setToToken(temp);
  };

  const handleSwap = () => {
    setShowConfirm(false);
    toast.success(`Swapped ${amount} ${fromToken.symbol} → ${outputAmount.toFixed(6)} ${toToken.symbol}`);
    setAmount('');
  };

  const TokenSelector = ({ token, show, setShow, onSelect, label }: any) => (
    <div className="glass-card rounded-2xl p-5">
      <p className="text-sm text-muted-foreground mb-3">{label}</p>
      <button onClick={() => setShow(!show)} className="flex items-center gap-3 mb-3">
        <TokenIcon symbol={token.symbol} color={token.color} size="sm" />
        <span className="font-medium text-foreground">{token.symbol}</span>
        <span className="text-xs text-muted-foreground px-1.5 py-0.5 rounded bg-secondary/50">{token.chain}</span>
        <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${show ? 'rotate-180' : ''}`} />
      </button>
      {show && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="space-y-1 border-t border-border pt-2 mb-3 max-h-36 overflow-y-auto">
          {TOKENS.filter(t => t.symbol !== token.symbol).map(t => (
            <button key={t.symbol} onClick={() => { onSelect(t); setShow(false); }}
              className="flex items-center gap-3 w-full rounded-xl px-3 py-2 hover:bg-secondary/50 transition-colors">
              <TokenIcon symbol={t.symbol} color={t.color} size="sm" />
              <span className="text-sm text-foreground">{t.symbol}</span>
              <span className="text-xs text-muted-foreground ml-auto">{t.chain}</span>
            </button>
          ))}
        </motion.div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div animate={{ opacity: [0.05, 0.12, 0.05] }} transition={{ duration: 4, repeat: Infinity }} className="absolute -top-40 left-0 h-80 w-80 rounded-full bg-warning/10 blur-[120px]" />
      </div>

      <div className="relative z-10 px-6 pt-6">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="text-muted-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-display text-xl font-bold text-foreground">Swap</h1>
        </div>

        {/* From */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <TokenSelector token={fromToken} show={showFrom} setShow={setShowFrom} onSelect={setFromToken} label="From" />
          <div className="px-5 pb-5 -mt-1 glass-card rounded-b-2xl" style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0 }}>
            <Input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="border-none bg-transparent text-2xl font-display font-bold text-foreground placeholder:text-muted-foreground/30 p-0 h-auto focus-visible:ring-0"
            />
            <p className="text-xs text-muted-foreground mt-1">Balance: {fromToken.balance} {fromToken.symbol}</p>
          </div>
        </motion.div>

        {/* Flip Button */}
        <div className="flex justify-center -my-3 relative z-10">
          <motion.button
            whileHover={{ rotate: 180, scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300 }}
            onClick={handleFlip}
            className="flex h-11 w-11 items-center justify-center rounded-full gradient-primary shadow-lg shadow-primary/30"
          >
            <ArrowDownUp className="h-4 w-4 text-primary-foreground" />
          </motion.button>
        </div>

        {/* To */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <TokenSelector token={toToken} show={showTo} setShow={setShowTo} onSelect={setToToken} label="To" />
          <div className="px-5 pb-5 -mt-1 glass-card rounded-b-2xl" style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0 }}>
            <p className="text-2xl font-display font-bold text-foreground">
              {outputAmount > 0 ? outputAmount.toFixed(6) : '0.00'}
            </p>
          </div>
        </motion.div>

        {/* Cross-chain Route Info */}
        {isCrossChain && parseFloat(amount || '0') > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card gradient-border rounded-2xl p-4 mt-4 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-warning/10">
              <Route className="h-4 w-4 text-warning" />
            </div>
            <div className="text-xs text-muted-foreground">
              <span className="text-foreground font-semibold">Cross-chain route: </span>
              {fromToken.chain} → {toToken.chain} via bridge • ~2 min • ~$3.50 fee
            </div>
          </motion.div>
        )}

        {/* Fee */}
        {parseFloat(amount || '0') > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-2xl p-4 mt-3 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Rate</span><span className="text-foreground font-medium">1 {fromToken.symbol} = {rate.toFixed(6)} {toToken.symbol}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Slippage</span><span className="text-foreground">0.5%</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Service Fee</span><span className="text-foreground">0.3%</span></div>
          </motion.div>
        )}

        <Button
          className="w-full gradient-primary h-14 rounded-2xl text-base font-semibold text-primary-foreground mt-6 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-shadow"
          disabled={!parseFloat(amount || '0')}
          onClick={() => setShowConfirm(true)}
        >
          {isCrossChain ? 'Bridge & Swap' : 'Swap'}
        </Button>
      </div>

      <ConfirmModal
        open={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleSwap}
        title="Confirm Swap"
        details={[
          { label: 'From', value: `${amount} ${fromToken.symbol} (${fromToken.chain})` },
          { label: 'To', value: `${outputAmount.toFixed(6)} ${toToken.symbol} (${toToken.chain})` },
          { label: 'Rate', value: `1 ${fromToken.symbol} = ${rate.toFixed(6)} ${toToken.symbol}` },
          { label: 'Slippage', value: '0.5%' },
          { label: 'Fee', value: isCrossChain ? '~$3.50' : '~$1.20' },
        ]}
        type="swap"
      />

      <BottomNav />
    </div>
  );
};

export default Swap;
