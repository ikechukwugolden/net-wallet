import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CreditCard, Sparkles, Lock, Globe } from "lucide-react";
import { useWallet } from "@/contexts/WalletContext";
import BottomNav from "@/components/BottomNav";

const CryptoCard = () => {
  const navigate = useNavigate();
  const { address, balances, selectedNetwork } = useWallet();

  const truncatedAddress = address ? `${address.slice(0, 6)}····${address.slice(-4)}` : '····';
  const balance = balances[selectedNetwork] || '0.00';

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
          className="relative w-full aspect-[1.6/1] max-w-sm mx-auto mb-8"
        >
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary via-primary/80 to-accent shadow-2xl shadow-primary/30 overflow-hidden">
            {/* Card pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-6 right-6 w-24 h-24 rounded-full border-2 border-white/30" />
              <div className="absolute top-10 right-10 w-16 h-16 rounded-full border-2 border-white/20" />
            </div>

            <div className="relative h-full flex flex-col justify-between p-6">
              <div className="flex items-center justify-between">
                <span className="text-primary-foreground/80 text-xs font-medium tracking-wider uppercase">NexWallet</span>
                <CreditCard className="h-6 w-6 text-primary-foreground/60" />
              </div>

              <div>
                <p className="text-primary-foreground/60 text-xs mb-1">Balance</p>
                <p className="text-primary-foreground text-2xl font-display font-bold">
                  {parseFloat(balance).toFixed(4)} ETH
                </p>
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <p className="text-primary-foreground/60 text-[10px] mb-0.5">Card Number</p>
                  <p className="text-primary-foreground font-mono text-sm tracking-wider">{truncatedAddress}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Globe className="h-3 w-3 text-primary-foreground/60" />
                  <span className="text-primary-foreground/60 text-[10px]">Virtual</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Coming Soon Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card rounded-2xl p-6 text-center space-y-4"
        >
          <div className="flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
              <Sparkles className="h-7 w-7 text-primary" />
            </div>
          </div>
          <h2 className="text-lg font-display font-bold text-foreground">Coming Soon</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Spend your crypto anywhere with the NexWallet virtual card. 
            Link your wallet balance and pay online instantly.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {['Online Payments', 'Instant Conversion', 'No Hidden Fees'].map(f => (
              <span key={f} className="px-3 py-1.5 rounded-full bg-secondary/50 text-xs text-muted-foreground">
                {f}
              </span>
            ))}
          </div>
        </motion.div>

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
