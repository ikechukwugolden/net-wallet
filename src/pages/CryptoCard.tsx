import { useState, useEffect } from 'react';
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, CreditCard, Lock, Globe, Loader2, Eye, EyeOff, Plus, Snowflake, DollarSign } from "lucide-react";
import { useWallet } from "@/contexts/WalletContext";
import { useAuth } from "@/contexts/AuthContext";
import { useEmailVerified } from "@/hooks/useEmailVerification";
import EmailVerificationGate from "@/components/EmailVerificationGate";
import BottomNav from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface VirtualCard {
  id: string;
  card_pan: string;
  masked_pan: string;
  cvv: string;
  expiration: string;
  currency: string;
  balance: number;
  status: string;
  name_on_card: string;
}

const CryptoCard = () => {
  const navigate = useNavigate();
  const { address, balances, selectedNetwork } = useWallet();
  const { user } = useAuth();
  const { isVerified } = useEmailVerified();
  const [card, setCard] = useState<VirtualCard | null>(null);
  const [loading, setLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [fundAmount, setFundAmount] = useState('');
  const [funding, setFunding] = useState(false);
  const [creating, setCreating] = useState(false);
  const [cardId, setCardId] = useState<string | null>(null);

  if (!isVerified) {
    return <EmailVerificationGate action="use crypto cards" />;
  }

  const balance = balances[selectedNetwork] || '0.00';

  const handleCreateCard = async () => {
    if (!user) return;
    setCreating(true);
    try {
      const { data, error } = await supabase.functions.invoke('flutterwave-cards', {
        body: {
          action: 'create',
          currency: 'USD',
          amount: 5,
          billing_name: user.email?.split('@')[0] || 'NexWallet User',
        },
      });

      if (error) throw new Error('Failed to create card');
      setCard(data);
      setCardId(data.id);
      toast.success('Virtual card created!');
    } catch (err: any) {
      toast.error(err.message || 'Card creation failed');
    }
    setCreating(false);
  };

  const handleFund = async () => {
    if (!cardId || !fundAmount) return;
    setFunding(true);
    try {
      const { data, error } = await supabase.functions.invoke('flutterwave-cards', {
        body: { action: 'fund', card_id: cardId, amount: parseFloat(fundAmount) },
      });
      if (error) throw new Error('Funding failed');
      toast.success(`Funded $${fundAmount} to card`);
      setFundAmount('');
      // Refresh card data
      const { data: updated } = await supabase.functions.invoke('flutterwave-cards', {
        body: { action: 'get', card_id: cardId },
      });
      if (updated) setCard(updated);
    } catch (err: any) {
      toast.error(err.message || 'Funding failed');
    }
    setFunding(false);
  };

  const maskedNumber = card?.masked_pan || '•••• •••• •••• ••••';
  const displayNumber = showDetails ? (card?.card_pan || maskedNumber) : maskedNumber;

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="relative z-10 px-6 pt-6">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="text-muted-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-display text-xl font-bold text-foreground">Crypto Card</h1>
        </div>

        {/* Virtual Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative w-full aspect-[1.6/1] max-w-sm mx-auto mb-6"
        >
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary via-primary/80 to-accent shadow-2xl shadow-primary/30 overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-6 right-6 w-24 h-24 rounded-full border-2 border-white/30" />
              <div className="absolute top-10 right-10 w-16 h-16 rounded-full border-2 border-white/20" />
            </div>

            <div className="relative h-full flex flex-col justify-between p-6">
              <div className="flex items-center justify-between">
                <span className="text-primary-foreground/80 text-xs font-medium tracking-wider uppercase">NexWallet</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => setShowDetails(!showDetails)}>
                    {showDetails ? <EyeOff className="h-4 w-4 text-primary-foreground/60" /> : <Eye className="h-4 w-4 text-primary-foreground/60" />}
                  </button>
                  <CreditCard className="h-6 w-6 text-primary-foreground/60" />
                </div>
              </div>

              <div>
                <p className="text-primary-foreground/60 text-xs mb-1">Balance</p>
                <p className="text-primary-foreground text-2xl font-display font-bold">
                  ${card?.balance?.toFixed(2) || '0.00'}
                </p>
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <p className="text-primary-foreground/60 text-[10px] mb-0.5">Card Number</p>
                  <p className="text-primary-foreground font-mono text-sm tracking-wider">{displayNumber}</p>
                </div>
                <div className="text-right">
                  {showDetails && card?.cvv && (
                    <p className="text-primary-foreground/80 text-[10px]">CVV: {card.cvv}</p>
                  )}
                  {card?.expiration && (
                    <p className="text-primary-foreground/60 text-[10px]">{card.expiration}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Actions */}
        {!card ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card rounded-2xl p-6 text-center space-y-4"
          >
            <div className="flex justify-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <Plus className="h-7 w-7 text-primary" />
              </div>
            </div>
            <h2 className="text-lg font-display font-bold text-foreground">Create Virtual Card</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Get a virtual Visa card to spend your crypto anywhere online. Powered by Flutterwave.
            </p>
            <Button
              onClick={handleCreateCard}
              disabled={creating}
              className="w-full gradient-primary h-12 rounded-xl text-primary-foreground font-semibold"
            >
              {creating ? <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Creating...</span> : 'Create Card ($5 min funding)'}
            </Button>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            {/* Fund Card */}
            <div className="glass-card rounded-2xl p-5">
              <p className="text-sm text-muted-foreground mb-3">Fund Card</p>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 flex-1">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <Input
                    type="number"
                    placeholder="Amount (USD)"
                    value={fundAmount}
                    onChange={e => setFundAmount(e.target.value)}
                    className="border-none bg-secondary/50 rounded-xl h-11"
                  />
                </div>
                <Button
                  onClick={handleFund}
                  disabled={funding || !fundAmount}
                  className="gradient-primary rounded-xl h-11 px-5 text-primary-foreground font-semibold"
                >
                  {funding ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Fund'}
                </Button>
              </div>
            </div>

            {/* Card status */}
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${card.status === 'active' ? 'bg-green-400' : 'bg-yellow-400'}`} />
                  <span className="text-sm text-foreground capitalize">{card.status || 'Active'}</span>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Globe className="h-3 w-3" />
                  <span>Virtual Visa</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Security note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-4 flex items-center gap-2 justify-center text-xs text-muted-foreground"
        >
          <Lock className="h-3 w-3" />
          <span>Protected with advanced encryption</span>
        </motion.div>
      </div>
      <BottomNav />
    </div>
  );
};

export default CryptoCard;
