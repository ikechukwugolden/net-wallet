import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TOKENS } from "@/data/mock";
import { ArrowLeft, CreditCard, Smartphone, Building2, ChevronDown } from "lucide-react";
import TokenIcon from "@/components/TokenIcon";
import ConfirmModal from "@/components/ConfirmModal";
import BottomNav from "@/components/BottomNav";
import { toast } from "sonner";

const PAYMENT_METHODS = [
  { id: 'card', label: 'Debit Card', icon: CreditCard, desc: 'Visa, Mastercard' },
  { id: 'apple', label: 'Apple Pay', icon: Smartphone, desc: 'Quick checkout' },
  { id: 'bank', label: 'Bank Transfer', icon: Building2, desc: 'Wire transfer' },
];

const Buy = () => {
  const navigate = useNavigate();
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<'USD' | 'NGN'>('USD');
  const [selectedToken, setSelectedToken] = useState(TOKENS[0]);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [showTokens, setShowTokens] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const usdAmount = currency === 'NGN' ? parseFloat(amount || '0') / 1600 : parseFloat(amount || '0');
  const cryptoAmount = usdAmount / (selectedToken.usdValue / selectedToken.balance);
  const fee = usdAmount * 0.015;

  const handleBuy = () => {
    setShowConfirm(false);
    toast.success(`Bought ${cryptoAmount.toFixed(6)} ${selectedToken.symbol}!`);
    setAmount('');
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div animate={{ opacity: [0.05, 0.12, 0.05] }} transition={{ duration: 4, repeat: Infinity }} className="absolute -top-40 left-1/2 h-80 w-80 rounded-full bg-accent/10 blur-[120px]" />
      </div>

      <div className="relative z-10 px-6 pt-6">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="text-muted-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-display text-xl font-bold text-foreground">Buy Crypto</h1>
        </div>

        {/* Amount */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-5 mb-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-muted-foreground">You pay</p>
            <button onClick={() => setCurrency(c => c === 'USD' ? 'NGN' : 'USD')} className="text-xs font-medium text-primary px-2.5 py-1 rounded-full bg-primary/10 hover:bg-primary/20 transition-colors">
              {currency}
            </button>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl text-muted-foreground">{currency === 'USD' ? '$' : '₦'}</span>
            <Input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="border-none bg-transparent text-3xl font-display font-bold text-foreground placeholder:text-muted-foreground/30 p-0 h-auto focus-visible:ring-0"
            />
          </div>
        </motion.div>

        {/* Token Selector */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass-card rounded-2xl p-5 mb-4">
          <p className="text-sm text-muted-foreground mb-3">You receive</p>
          <button onClick={() => setShowTokens(!showTokens)} className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3">
              <TokenIcon symbol={selectedToken.symbol} color={selectedToken.color} />
              <div className="text-left">
                <p className="font-medium text-foreground">{selectedToken.symbol}</p>
                <p className="text-xs text-muted-foreground">{selectedToken.chain}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-display text-xl font-bold text-foreground">
                {usdAmount > 0 ? cryptoAmount.toFixed(6) : '0.00'}
              </span>
              <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${showTokens ? 'rotate-180' : ''}`} />
            </div>
          </button>
          {showTokens && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="mt-3 space-y-1 border-t border-border pt-3 max-h-48 overflow-y-auto">
              {TOKENS.map(t => (
                <button key={t.symbol} onClick={() => { setSelectedToken(t); setShowTokens(false); }}
                  className="flex items-center gap-3 w-full rounded-xl px-3 py-2.5 hover:bg-secondary/50 transition-colors">
                  <TokenIcon symbol={t.symbol} color={t.color} size="sm" />
                  <span className="text-sm font-medium text-foreground">{t.symbol}</span>
                  <span className="text-xs text-muted-foreground ml-auto">{t.chain}</span>
                </button>
              ))}
            </motion.div>
          )}
        </motion.div>

        {/* Payment Method */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card rounded-2xl p-5 mb-4">
          <p className="text-sm text-muted-foreground mb-3">Payment Method</p>
          <div className="space-y-2">
            {PAYMENT_METHODS.map(pm => (
              <motion.button
                key={pm.id}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setPaymentMethod(pm.id)}
                className={`flex items-center gap-3 w-full rounded-xl px-4 py-3.5 transition-all border ${
                  paymentMethod === pm.id ? 'border-primary bg-primary/5 shadow-md shadow-primary/10' : 'border-border bg-secondary/30 hover:bg-secondary/50'
                }`}
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${paymentMethod === pm.id ? 'bg-primary/10' : 'bg-secondary/50'}`}>
                  <pm.icon className={`h-4 w-4 ${paymentMethod === pm.id ? 'text-primary' : 'text-muted-foreground'}`} />
                </div>
                <div className="text-left">
                  <span className={`text-sm font-medium ${paymentMethod === pm.id ? 'text-foreground' : 'text-muted-foreground'}`}>{pm.label}</span>
                  <p className="text-xs text-muted-foreground">{pm.desc}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Fee Breakdown */}
        {usdAmount > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-2xl p-5 mb-6">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Amount</span><span className="text-foreground">${usdAmount.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Network Fee</span><span className="text-foreground">$2.50</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Service Fee (1.5%)</span><span className="text-foreground">${fee.toFixed(2)}</span></div>
              <div className="border-t border-border pt-2 flex justify-between font-semibold">
                <span className="text-foreground">Total</span>
                <span className="text-foreground">${(usdAmount + 2.5 + fee).toFixed(2)}</span>
              </div>
            </div>
          </motion.div>
        )}

        <Button
          className="w-full gradient-primary h-14 rounded-2xl text-base font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-shadow"
          disabled={!usdAmount}
          onClick={() => setShowConfirm(true)}
        >
          Buy {selectedToken.symbol}
        </Button>
      </div>

      <ConfirmModal
        open={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleBuy}
        title="Confirm Purchase"
        details={[
          { label: 'You Pay', value: `${currency === 'USD' ? '$' : '₦'}${amount}` },
          { label: 'You Receive', value: `${cryptoAmount.toFixed(6)} ${selectedToken.symbol}` },
          { label: 'Payment', value: PAYMENT_METHODS.find(p => p.id === paymentMethod)?.label || '' },
          { label: 'Network Fee', value: '$2.50' },
          { label: 'Service Fee', value: `$${fee.toFixed(2)}` },
          { label: 'Total', value: `$${(usdAmount + 2.5 + fee).toFixed(2)}` },
        ]}
        type="buy"
      />

      <BottomNav />
    </div>
  );
};

export default Buy;
