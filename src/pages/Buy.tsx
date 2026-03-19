import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, CreditCard, Building2, ChevronDown, Loader2, TrendingUp, Shield, RefreshCw } from "lucide-react";
import TokenIcon from "@/components/TokenIcon";
import BottomNav from "@/components/BottomNav";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useWallet } from "@/contexts/WalletContext";
import { useCryptoPrices } from "@/hooks/useCryptoPrices";
import { useEmailVerified } from "@/hooks/useEmailVerification";
import EmailVerificationGate from "@/components/EmailVerificationGate";
import { supabase } from "@/integrations/supabase/client";
import { FEE_PERCENTAGE } from "@/lib/wallet";

const BUYABLE_TOKENS = [
  { symbol: 'ETH', name: 'Ethereum', color: '#627EEA' },
  { symbol: 'BTC', name: 'Bitcoin', color: '#F7931A' },
  { symbol: 'USDT', name: 'Tether', color: '#26A17B' },
  { symbol: 'BNB', name: 'BNB', color: '#F0B90B' },
  { symbol: 'USDC', name: 'USD Coin', color: '#2775CA' },
  { symbol: 'SOL', name: 'Solana', color: '#9945FF' },
];

const PAYMENT_METHODS = [
  { id: 'card', label: 'Debit Card', icon: CreditCard, desc: 'Visa, Mastercard, Verve' },
  { id: 'bank', label: 'Bank Transfer', icon: Building2, desc: 'Instant bank payment' },
];

const Buy = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { address } = useWallet();
  const { isVerified } = useEmailVerified();
  const { data: prices, isLoading: pricesLoading, refetch: refetchPrices } = useCryptoPrices(
    BUYABLE_TOKENS.map(t => t.symbol)
  );

  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<'NGN' | 'USD'>('NGN');
  const [selectedToken, setSelectedToken] = useState(BUYABLE_TOKENS[0]);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [showTokens, setShowTokens] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);

  // Verify payment on return
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const verifyRef = params.get('verify') || params.get('reference');
    if (!verifyRef) return;

    const verify = async () => {
      try {
        const { data } = await supabase.functions.invoke('paystack', {
          body: { action: 'verify', reference: verifyRef },
        });

        if (data?.status === 'success') {
          toast.success('Payment successful! Your crypto will be credited shortly.');
          if (user) {
            await supabase.from('transactions').insert({
              user_id: user.id,
              wallet_address: address || '',
              type: 'buy',
              amount: data.data?.amount ? data.data.amount / 100 : 0,
              token: data.data?.metadata?.crypto_token || 'ETH',
              network: 'ethereum',
              status: 'completed',
              tx_hash: verifyRef,
              fee_amount: (data.data?.amount || 0) / 100 * FEE_PERCENTAGE,
            });
            await supabase.from('earnings').insert({
              user_id: user.id,
              amount: (data.data?.amount || 0) / 100 * FEE_PERCENTAGE,
              token: data.data?.metadata?.crypto_token || 'ETH',
              source: 'buy_fee',
              tx_hash: verifyRef,
            });
          }
        } else {
          toast.error('Payment was not successful');
        }
      } catch {
        toast.error('Unable to verify payment');
      }
      window.history.replaceState({}, '', '/buy');
    };
    verify();
  }, []);

  if (!isVerified) {
    return <EmailVerificationGate action="buy crypto" />;
  }

  const tokenPrice = prices?.[selectedToken.symbol];
  const numAmount = parseFloat(amount || '0');
  const usdAmount = currency === 'NGN' ? numAmount / (tokenPrice?.ngn ? tokenPrice.ngn / tokenPrice.usd : 1600) : numAmount;
  const serviceFee = usdAmount * FEE_PERCENTAGE;
  const totalUsd = usdAmount + serviceFee;
  const cryptoAmount = tokenPrice?.usd ? usdAmount / tokenPrice.usd : 0;
  const exchangeRate = tokenPrice?.usd || 0;
  const ngnRate = tokenPrice?.ngn || 0;

  const handleBuy = async () => {
    if (!user || !address || !tokenPrice) return;
    setProcessing(true);

    try {
      const reference = `nex_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const payAmount = currency === 'NGN' ? numAmount : numAmount * ngnRate / exchangeRate;

      // Create payment record
      await supabase.from('payments').insert({
        user_id: user.id,
        reference,
        amount: payAmount,
        currency: 'NGN',
        provider: 'paystack',
        crypto_amount: cryptoAmount,
        crypto_token: selectedToken.symbol,
        wallet_address: address,
      });

      // Initialize Paystack payment
      const { data, error } = await supabase.functions.invoke('paystack', {
        body: {
          action: 'initialize',
          email: user.email,
          amount: payAmount,
          currency: 'NGN',
          reference,
          metadata: {
            crypto_token: selectedToken.symbol,
            crypto_amount: cryptoAmount,
            wallet_address: address,
          },
          callback_url: window.location.origin + '/buy?verify=' + reference,
        },
      });

      if (error || !data?.authorization_url) {
        throw new Error('Failed to initialize payment');
      }

      // Redirect to Paystack checkout
      window.location.href = data.authorization_url;
    } catch (err: any) {
      toast.error(err.message || 'Payment initialization failed');
    }
    setProcessing(false);
  };

  // Verify payment on return
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const verifyRef = params.get('verify') || params.get('reference');
    if (!verifyRef) return;

    const verify = async () => {
      try {
        const { data } = await supabase.functions.invoke('paystack', {
          body: { action: 'verify', reference: verifyRef },
        });

        if (data?.status === 'success') {
          toast.success('Payment successful! Your crypto will be credited shortly.');

          // Log transaction
          if (user) {
            await supabase.from('transactions').insert({
              user_id: user.id,
              wallet_address: address || '',
              type: 'buy',
              amount: data.data?.amount ? data.data.amount / 100 : 0,
              token: data.data?.metadata?.crypto_token || 'ETH',
              network: 'ethereum',
              status: 'completed',
              tx_hash: verifyRef,
              fee_amount: (data.data?.amount || 0) / 100 * FEE_PERCENTAGE,
            });

            await supabase.from('earnings').insert({
              user_id: user.id,
              amount: (data.data?.amount || 0) / 100 * FEE_PERCENTAGE,
              token: data.data?.metadata?.crypto_token || 'ETH',
              source: 'buy_fee',
              tx_hash: verifyRef,
            });
          }
        } else {
          toast.error('Payment was not successful');
        }
      } catch {
        toast.error('Unable to verify payment');
      }
      // Clean URL
      window.history.replaceState({}, '', '/buy');
    };

    verify();
  }, []);

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div animate={{ opacity: [0.05, 0.12, 0.05] }} transition={{ duration: 4, repeat: Infinity }} className="absolute -top-40 left-1/2 h-80 w-80 rounded-full bg-accent/10 blur-[120px]" />
      </div>

      <AnimatePresence mode="wait">
        {showCheckout ? (
          /* ===== FULLSCREEN CHECKOUT ===== */
          <motion.div
            key="checkout"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-50 bg-background flex flex-col"
          >
            <div className="flex items-center gap-3 px-6 pt-6 pb-4 border-b border-border/30">
              <Button variant="ghost" size="icon" onClick={() => setShowCheckout(false)} className="text-muted-foreground">
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h1 className="font-display text-xl font-bold text-foreground">Confirm Purchase</h1>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 max-w-lg mx-auto w-full">
              {/* Token info */}
              <div className="flex items-center gap-4 mb-8">
                <TokenIcon symbol={selectedToken.symbol} color={selectedToken.color} />
                <div>
                  <p className="font-display text-2xl font-bold text-foreground">{selectedToken.name}</p>
                  <p className="text-sm text-muted-foreground">{selectedToken.symbol}</p>
                </div>
              </div>

              {/* Breakdown */}
              <div className="glass-card rounded-2xl p-6 space-y-4 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">You Pay</span>
                  <span className="text-foreground font-semibold">
                    {currency === 'NGN' ? '₦' : '$'}{numAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Live Price</span>
                  <span className="text-foreground">
                    ${exchangeRate.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Service Fee ({FEE_PERCENTAGE * 100}%)</span>
                  <span className="text-foreground">${serviceFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Exchange Rate</span>
                  <span className="text-foreground">1 {selectedToken.symbol} = ₦{ngnRate.toLocaleString()}</span>
                </div>
                <div className="border-t border-border pt-4 flex justify-between">
                  <span className="text-foreground font-bold text-lg">Total</span>
                  <span className="text-primary font-display font-bold text-lg">
                    ${totalUsd.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm bg-primary/5 rounded-xl p-3">
                  <span className="text-primary font-medium">You Receive</span>
                  <span className="text-primary font-bold">
                    {cryptoAmount.toFixed(6)} {selectedToken.symbol}
                  </span>
                </div>
              </div>

              {/* Security note */}
              <div className="flex items-center gap-2 justify-center text-xs text-muted-foreground mb-6">
                <Shield className="h-3.5 w-3.5" />
                <span>Secured by Paystack • 256-bit encryption</span>
              </div>

              <Button
                className="w-full gradient-primary h-14 rounded-2xl text-base font-semibold text-primary-foreground shadow-lg shadow-primary/20"
                disabled={processing || !tokenPrice}
                onClick={handleBuy}
              >
                {processing ? (
                  <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Processing...</span>
                ) : (
                  `Pay ${currency === 'NGN' ? '₦' : '$'}${numAmount.toLocaleString()}`
                )}
              </Button>
            </div>
          </motion.div>
        ) : (
          /* ===== MAIN BUY PAGE ===== */
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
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
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-muted-foreground">You receive</p>
                  {pricesLoading && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
                  {!pricesLoading && (
                    <button onClick={() => refetchPrices()} className="text-muted-foreground hover:text-foreground">
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <button onClick={() => setShowTokens(!showTokens)} className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3">
                    <TokenIcon symbol={selectedToken.symbol} color={selectedToken.color} />
                    <div className="text-left">
                      <p className="font-medium text-foreground">{selectedToken.symbol}</p>
                      <p className="text-xs text-muted-foreground">
                        {tokenPrice ? `$${tokenPrice.usd.toLocaleString()}` : 'Loading...'}
                        {tokenPrice && (
                          <span className={`ml-1.5 ${tokenPrice.change24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {tokenPrice.change24h >= 0 ? '+' : ''}{tokenPrice.change24h.toFixed(1)}%
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-xl font-bold text-foreground">
                      {cryptoAmount > 0 ? cryptoAmount.toFixed(6) : '0.00'}
                    </span>
                    <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${showTokens ? 'rotate-180' : ''}`} />
                  </div>
                </button>
                {showTokens && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="mt-3 space-y-1 border-t border-border pt-3 max-h-48 overflow-y-auto">
                    {BUYABLE_TOKENS.map(t => (
                      <button key={t.symbol} onClick={() => { setSelectedToken(t); setShowTokens(false); }}
                        className="flex items-center gap-3 w-full rounded-xl px-3 py-2.5 hover:bg-secondary/50 transition-colors">
                        <TokenIcon symbol={t.symbol} color={t.color} size="sm" />
                        <span className="text-sm font-medium text-foreground">{t.symbol}</span>
                        <span className="text-xs text-muted-foreground ml-auto">
                          {prices?.[t.symbol] ? `$${prices[t.symbol].usd.toLocaleString()}` : '...'}
                        </span>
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

              {/* Fee Summary */}
              {numAmount > 0 && tokenPrice && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-2xl p-5 mb-6">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Amount</span>
                      <span className="text-foreground">${usdAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Service Fee ({FEE_PERCENTAGE * 100}%)</span>
                      <span className="text-foreground">${serviceFee.toFixed(2)}</span>
                    </div>
                    <div className="border-t border-border pt-2 flex justify-between font-semibold">
                      <span className="text-foreground">Total</span>
                      <span className="text-foreground">${totalUsd.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-primary">
                      <span className="font-medium">You receive</span>
                      <span className="font-bold">{cryptoAmount.toFixed(6)} {selectedToken.symbol}</span>
                    </div>
                  </div>
                </motion.div>
              )}

              <Button
                className="w-full gradient-primary h-14 rounded-2xl text-base font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-shadow"
                disabled={!numAmount || !tokenPrice || pricesLoading}
                onClick={() => setShowCheckout(true)}
              >
                {pricesLoading ? (
                  <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Loading prices...</span>
                ) : (
                  `Buy ${selectedToken.symbol}`
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!showCheckout && <BottomNav />}
    </div>
  );
};

export default Buy;
