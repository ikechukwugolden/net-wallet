import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft, Plus, Clock, CheckCircle, AlertCircle, Shield, Users,
  ChevronRight, Ban, MessageSquare, Timer, ArrowUpDown
} from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useCryptoPrices } from "@/hooks/useCryptoPrices";

type Tab = 'market' | 'my-offers' | 'my-trades';
type OfferType = 'buy' | 'sell';

interface P2POffer {
  id: string;
  user_id: string;
  type: OfferType;
  crypto: string;
  fiat_currency: string;
  price_per_unit: number;
  min_amount: number;
  max_amount: number;
  available_qty: number;
  payment_methods: string[];
  status: string;
  created_at: string;
}

interface P2PTrade {
  id: string;
  offer_id: string;
  buyer_id: string;
  seller_id: string;
  crypto: string;
  crypto_amount: number;
  fiat_amount: number;
  fiat_currency: string;
  price_per_unit: number;
  fee_amount: number;
  status: string;
  payment_method: string;
  buyer_confirmed_at: string | null;
  seller_confirmed_at: string | null;
  expires_at: string;
  created_at: string;
}

const CRYPTO_OPTIONS = ['USDT', 'USDC', 'ETH', 'BNB'];
const PAYMENT_METHODS = ['bank_transfer', 'card'];
const FEE_RATE = 0.005; // 0.5%

const PaymentBadge = ({ method }: { method: string }) => (
  <span className="px-2 py-0.5 rounded-md bg-secondary/60 text-[10px] font-medium text-muted-foreground capitalize">
    {method.replace('_', ' ')}
  </span>
);

const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    pending: 'bg-warning/15 text-warning',
    paid: 'bg-primary/15 text-primary',
    released: 'bg-success/15 text-success',
    disputed: 'bg-destructive/15 text-destructive',
    cancelled: 'bg-muted text-muted-foreground',
    expired: 'bg-muted text-muted-foreground',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${styles[status] || styles.pending}`}>
      {status}
    </span>
  );
};

const P2P = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: prices } = useCryptoPrices(['USDT', 'USDC', 'ETH', 'BNB']);
  
  const [tab, setTab] = useState<Tab>('market');
  const [filterType, setFilterType] = useState<OfferType>('buy');
  const [selectedCrypto, setSelectedCrypto] = useState('USDT');
  const [offers, setOffers] = useState<P2POffer[]>([]);
  const [myOffers, setMyOffers] = useState<P2POffer[]>([]);
  const [myTrades, setMyTrades] = useState<P2PTrade[]>([]);
  const [loading, setLoading] = useState(true);

  // Create offer state
  const [showCreateOffer, setShowCreateOffer] = useState(false);
  const [offerForm, setOfferForm] = useState({
    type: 'sell' as OfferType,
    crypto: 'USDT',
    price: '',
    qty: '',
    minAmount: '5000',
    maxAmount: '500000',
  });

  // Trade state
  const [selectedOffer, setSelectedOffer] = useState<P2POffer | null>(null);
  const [tradeAmount, setTradeAmount] = useState('');

  const fetchOffers = useCallback(async () => {
    const { data } = await supabase
      .from('p2p_offers')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false });
    if (data) setOffers(data as unknown as P2POffer[]);
  }, []);

  const fetchMyOffers = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('p2p_offers')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (data) setMyOffers(data as unknown as P2POffer[]);
  }, [user]);

  const fetchMyTrades = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('p2p_trades')
      .select('*')
      .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
      .order('created_at', { ascending: false });
    if (data) setMyTrades(data as unknown as P2PTrade[]);
  }, [user]);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchOffers(), fetchMyOffers(), fetchMyTrades()]).finally(() => setLoading(false));
  }, [fetchOffers, fetchMyOffers, fetchMyTrades]);

  // Trade list refreshes after every user action (create / confirm / dispute)
  // and on a 15s interval. Realtime broadcasts were removed for security —
  // they exposed every authenticated user to other users' trade activity.
  useEffect(() => {
    if (!user) return;
    const id = setInterval(fetchMyTrades, 15_000);
    return () => clearInterval(id);
  }, [user, fetchMyTrades]);

  const handleCreateOffer = async () => {
    if (!user || !parseFloat(offerForm.price) || !parseFloat(offerForm.qty)) return;

    const { error } = await supabase.from('p2p_offers').insert({
      user_id: user.id,
      type: offerForm.type,
      crypto: offerForm.crypto,
      price_per_unit: parseFloat(offerForm.price),
      available_qty: parseFloat(offerForm.qty),
      min_amount: parseFloat(offerForm.minAmount),
      max_amount: parseFloat(offerForm.maxAmount),
      payment_methods: ['bank_transfer'],
    } as any);

    if (error) {
      toast.error('Failed to create offer');
      return;
    }
    toast.success('Offer created successfully!');
    setShowCreateOffer(false);
    setOfferForm({ type: 'sell', crypto: 'USDT', price: '', qty: '', minAmount: '5000', maxAmount: '500000' });
    fetchOffers();
    fetchMyOffers();
  };

  const handleStartTrade = async (offer: P2POffer) => {
    if (!user || !parseFloat(tradeAmount)) return;
    const fiatAmount = parseFloat(tradeAmount);
    const cryptoAmount = fiatAmount / offer.price_per_unit;
    const fee = cryptoAmount * FEE_RATE;

    const tradeData = {
      offer_id: offer.id,
      buyer_id: offer.type === 'sell' ? user.id : offer.user_id,
      seller_id: offer.type === 'sell' ? offer.user_id : user.id,
      crypto: offer.crypto,
      crypto_amount: cryptoAmount,
      fiat_amount: fiatAmount,
      fiat_currency: offer.fiat_currency,
      price_per_unit: offer.price_per_unit,
      fee_amount: fee,
      payment_method: offer.payment_methods[0] || 'bank_transfer',
    };

    const { error } = await supabase.from('p2p_trades').insert(tradeData as any);
    if (error) {
      toast.error('Failed to start trade');
      return;
    }

    // Save fee as earnings via server-side edge function
    await supabase.functions.invoke('record-earning', {
      body: {
        amount: fee * offer.price_per_unit,
        source: 'p2p_fee',
        token: offer.crypto,
      },
    });

    toast.success('Trade started! Send payment to the seller.');
    setSelectedOffer(null);
    setTradeAmount('');
    fetchMyTrades();
  };

  const handleConfirmPayment = async (trade: P2PTrade) => {
    const action = trade.buyer_id === user?.id ? 'confirm_payment' : 'release';
    const { data, error } = await supabase.functions.invoke('p2p-trade-action', {
      body: { trade_id: trade.id, action },
    });
    if (error || (data as any)?.error) {
      toast.error((data as any)?.error || 'Failed to update trade');
      return;
    }
    toast.success(trade.buyer_id === user?.id ? 'Payment confirmed!' : 'Crypto released!');
    fetchMyTrades();
  };

  const handleDispute = async (trade: P2PTrade) => {
    const { data, error } = await supabase.functions.invoke('p2p-trade-action', {
      body: { trade_id: trade.id, action: 'dispute' },
    });
    if (error || (data as any)?.error) {
      toast.error((data as any)?.error || 'Failed to raise dispute');
      return;
    }
    toast.info('Dispute raised. Our team will review.');
    fetchMyTrades();
  };

  const marketOffers = offers.filter(
    o => o.type === filterType && o.crypto === selectedCrypto && o.user_id !== user?.id
  );

  const getTimeRemaining = (expiresAt: string) => {
    const diff = new Date(expiresAt).getTime() - Date.now();
    if (diff <= 0) return 'Expired';
    const mins = Math.floor(diff / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="relative z-10 px-4 pt-6 max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="text-muted-foreground">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="font-display text-xl font-bold text-foreground">P2P Trading</h1>
          </div>
          <Button size="sm" onClick={() => setShowCreateOffer(true)} className="rounded-xl gap-1.5 bg-primary text-primary-foreground">
            <Plus className="h-4 w-4" /> Create Offer
          </Button>
        </div>

        {/* Tab navigation */}
        <div className="flex gap-1 mb-5 bg-secondary/30 rounded-xl p-1">
          {([
            { key: 'market', label: 'Market', icon: Users },
            { key: 'my-offers', label: 'My Offers', icon: ArrowUpDown },
            { key: 'my-trades', label: 'Trades', icon: Shield },
          ] as const).map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === t.key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        {/* Market tab */}
        {tab === 'market' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {/* Buy/Sell filter */}
            <div className="flex gap-2">
              {(['buy', 'sell'] as OfferType[]).map(t => (
                <button
                  key={t}
                  onClick={() => setFilterType(t)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    filterType === t
                      ? t === 'buy' ? 'bg-success text-success-foreground' : 'bg-destructive text-destructive-foreground'
                      : 'bg-secondary/40 text-muted-foreground'
                  }`}
                >
                  {t === 'buy' ? 'I want to Buy' : 'I want to Sell'}
                </button>
              ))}
            </div>

            {/* Crypto filter */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {CRYPTO_OPTIONS.map(c => (
                <button
                  key={c}
                  onClick={() => setSelectedCrypto(c)}
                  className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedCrypto === c ? 'bg-primary text-primary-foreground' : 'bg-secondary/40 text-muted-foreground hover:bg-secondary'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Offers list */}
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="h-6 w-6 rounded-full gradient-primary animate-spin" />
              </div>
            ) : marketOffers.length === 0 ? (
              <div className="glass-card rounded-2xl p-8 text-center">
                <Users className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No offers available yet</p>
                <p className="text-xs text-muted-foreground/60 mt-1">Be the first to create an offer!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {marketOffers.map(offer => (
                  <motion.div
                    key={offer.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card rounded-2xl p-4 cursor-pointer hover:border-primary/30 transition-colors"
                    onClick={() => { setSelectedOffer(offer); setTradeAmount(''); }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <span className={`text-xs font-bold ${offer.type === 'sell' ? 'text-success' : 'text-destructive'}`}>
                          {offer.type === 'sell' ? 'SELLING' : 'BUYING'}
                        </span>
                        <p className="text-base font-bold text-foreground mt-0.5">
                          ₦{offer.price_per_unit.toLocaleString()} <span className="text-xs text-muted-foreground font-normal">/ {offer.crypto}</span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Available</p>
                        <p className="text-sm font-semibold text-foreground">{offer.available_qty} {offer.crypto}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1">
                        {offer.payment_methods.map(m => <PaymentBadge key={m} method={m} />)}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <span>₦{offer.min_amount.toLocaleString()} – ₦{offer.max_amount.toLocaleString()}</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* My Offers tab */}
        {tab === 'my-offers' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
            {myOffers.length === 0 ? (
              <div className="glass-card rounded-2xl p-8 text-center">
                <ArrowUpDown className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No offers created yet</p>
              </div>
            ) : myOffers.map(offer => (
              <div key={offer.id} className="glass-card rounded-2xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold ${offer.type === 'sell' ? 'text-destructive' : 'text-success'}`}>
                      {offer.type.toUpperCase()}
                    </span>
                    <span className="text-sm font-bold text-foreground">{offer.crypto}</span>
                  </div>
                  <StatusBadge status={offer.status} />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Price</span>
                  <span className="text-foreground font-medium">₦{offer.price_per_unit.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Available</span>
                  <span className="text-foreground">{offer.available_qty} {offer.crypto}</span>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {/* My Trades tab */}
        {tab === 'my-trades' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
            {myTrades.length === 0 ? (
              <div className="glass-card rounded-2xl p-8 text-center">
                <Shield className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No trades yet</p>
              </div>
            ) : myTrades.map(trade => {
              const isBuyer = trade.buyer_id === user?.id;
              const canConfirm = isBuyer ? trade.status === 'pending' : trade.status === 'paid';
              const timeLeft = getTimeRemaining(trade.expires_at);

              return (
                <div key={trade.id} className="glass-card rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold ${isBuyer ? 'text-success' : 'text-destructive'}`}>
                        {isBuyer ? 'BUYING' : 'SELLING'}
                      </span>
                      <span className="text-sm font-bold text-foreground">
                        {trade.crypto_amount.toFixed(4)} {trade.crypto}
                      </span>
                    </div>
                    <StatusBadge status={trade.status} />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">Amount</span>
                      <p className="text-foreground font-medium">₦{trade.fiat_amount.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Rate</span>
                      <p className="text-foreground font-medium">₦{trade.price_per_unit.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Fee</span>
                      <p className="text-foreground font-medium">{trade.fee_amount.toFixed(4)} {trade.crypto}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Timer className="h-3 w-3 text-warning" />
                      <span className="text-warning text-xs font-medium">{timeLeft}</span>
                    </div>
                  </div>

                  {(trade.status === 'pending' || trade.status === 'paid') && (
                    <div className="flex gap-2">
                      {canConfirm && (
                        <Button
                          size="sm"
                          onClick={() => handleConfirmPayment(trade)}
                          className="flex-1 rounded-xl bg-success text-success-foreground hover:bg-success/90 text-xs"
                        >
                          <CheckCircle className="h-3.5 w-3.5 mr-1" />
                          {isBuyer ? 'I Have Paid' : 'Release Crypto'}
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDispute(trade)}
                        className="rounded-xl text-xs border-destructive/30 text-destructive hover:bg-destructive/10"
                      >
                        <MessageSquare className="h-3.5 w-3.5 mr-1" />
                        Dispute
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </motion.div>
        )}

        {/* Escrow info */}
        <div className="flex items-start gap-2 px-1 mt-4">
          <Shield className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            All P2P trades are protected by NexWallet's escrow system. Crypto is held securely until payment is confirmed. 
            A 0.5% fee is charged per trade.
          </p>
        </div>
      </div>

      {/* Create Offer Modal */}
      <AnimatePresence>
        {showCreateOffer && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm md:p-4 overflow-y-auto"
            onClick={() => setShowCreateOffer(false)}
          >
            <motion.div
              initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="w-full max-w-lg glass-card-strong rounded-t-3xl md:rounded-3xl p-6 space-y-4 max-h-[90vh] overflow-y-auto my-auto"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="text-lg font-bold text-foreground">Create P2P Offer</h2>

              <div className="flex gap-2">
                {(['buy', 'sell'] as OfferType[]).map(t => (
                  <button
                    key={t}
                    onClick={() => setOfferForm(prev => ({ ...prev, type: t }))}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                      offerForm.type === t
                        ? t === 'buy' ? 'bg-success text-success-foreground' : 'bg-destructive text-destructive-foreground'
                        : 'bg-secondary/40 text-muted-foreground'
                    }`}
                  >
                    {t === 'buy' ? 'Buy Crypto' : 'Sell Crypto'}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                {CRYPTO_OPTIONS.map(c => (
                  <button
                    key={c}
                    onClick={() => setOfferForm(prev => ({ ...prev, crypto: c }))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                      offerForm.crypto === c ? 'bg-primary text-primary-foreground' : 'bg-secondary/40 text-muted-foreground'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Price per {offerForm.crypto} (₦)</label>
                  <Input
                    type="number"
                    placeholder="e.g. 1650"
                    value={offerForm.price}
                    onChange={e => setOfferForm(prev => ({ ...prev, price: e.target.value }))}
                    className="bg-secondary/30 border-border/40 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Quantity ({offerForm.crypto})</label>
                  <Input
                    type="number"
                    placeholder="e.g. 100"
                    value={offerForm.qty}
                    onChange={e => setOfferForm(prev => ({ ...prev, qty: e.target.value }))}
                    className="bg-secondary/30 border-border/40 rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Min (₦)</label>
                    <Input
                      type="number"
                      value={offerForm.minAmount}
                      onChange={e => setOfferForm(prev => ({ ...prev, minAmount: e.target.value }))}
                      className="bg-secondary/30 border-border/40 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Max (₦)</label>
                    <Input
                      type="number"
                      value={offerForm.maxAmount}
                      onChange={e => setOfferForm(prev => ({ ...prev, maxAmount: e.target.value }))}
                      className="bg-secondary/30 border-border/40 rounded-xl"
                    />
                  </div>
                </div>
              </div>

              <Button
                onClick={handleCreateOffer}
                disabled={!parseFloat(offerForm.price) || !parseFloat(offerForm.qty)}
                className="w-full h-12 rounded-2xl text-base font-semibold bg-primary text-primary-foreground"
              >
                Create Offer
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trade Modal */}
      <AnimatePresence>
        {selectedOffer && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm md:p-4 overflow-y-auto"
            onClick={() => setSelectedOffer(null)}
          >
            <motion.div
              initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="w-full max-w-lg glass-card-strong rounded-t-3xl md:rounded-3xl p-6 space-y-4 max-h-[90vh] overflow-y-auto my-auto"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="text-lg font-bold text-foreground">
                {selectedOffer.type === 'sell' ? 'Buy' : 'Sell'} {selectedOffer.crypto}
              </h2>

              <div className="glass-card rounded-2xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Price</span>
                  <span className="text-foreground font-semibold">₦{selectedOffer.price_per_unit.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Available</span>
                  <span className="text-foreground">{selectedOffer.available_qty} {selectedOffer.crypto}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Limits</span>
                  <span className="text-foreground">₦{selectedOffer.min_amount.toLocaleString()} – ₦{selectedOffer.max_amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Fee</span>
                  <span className="text-foreground">0.5%</span>
                </div>
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Amount (₦)</label>
                <Input
                  type="number"
                  placeholder={`Min ₦${selectedOffer.min_amount.toLocaleString()}`}
                  value={tradeAmount}
                  onChange={e => setTradeAmount(e.target.value)}
                  className="bg-secondary/30 border-border/40 rounded-xl text-lg font-bold"
                />
                {parseFloat(tradeAmount) > 0 && (
                  <p className="text-xs text-muted-foreground mt-1.5">
                    You'll receive ≈ {(parseFloat(tradeAmount) / selectedOffer.price_per_unit * (1 - FEE_RATE)).toFixed(4)} {selectedOffer.crypto}
                    <span className="text-muted-foreground/60"> (after 0.5% fee)</span>
                  </p>
                )}
              </div>

              <div className="flex items-start gap-2">
                <Shield className="h-4 w-4 text-success shrink-0 mt-0.5" />
                <p className="text-[11px] text-muted-foreground">
                  Crypto will be held in escrow. You have 30 minutes to complete payment. Trade is protected by NexWallet.
                </p>
              </div>

              <Button
                onClick={() => handleStartTrade(selectedOffer)}
                disabled={
                  !parseFloat(tradeAmount) ||
                  parseFloat(tradeAmount) < selectedOffer.min_amount ||
                  parseFloat(tradeAmount) > selectedOffer.max_amount
                }
                className="w-full h-12 rounded-2xl text-base font-semibold bg-success text-success-foreground hover:bg-success/90"
              >
                Start Trade
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
};

export default P2P;
