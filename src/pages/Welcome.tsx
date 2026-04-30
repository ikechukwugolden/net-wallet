import { useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, Zap, Globe, Lock, Download } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const features = [
  { icon: Shield, title: "Self-Custody Security", desc: "Your keys, your crypto. Full control always." },
  { icon: Globe, title: "Multi-Chain Support", desc: "Ethereum, BNB Chain, Polygon & more." },
  { icon: Zap, title: "Instant Cross-Chain Swaps", desc: "Swap across chains in seconds." },
  { icon: Lock, title: "Fast & Secure", desc: "Enterprise-grade encryption at every step." },
];

const containerVariants = { hidden: {}, visible: { transition: { staggerChildren: 0.12 } } };
const itemVariants = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } } };

const Welcome = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, loading, navigate]);

  if (loading || user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="h-8 w-8 rounded-full gradient-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-between bg-background px-6 py-12 overflow-hidden">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.3, 0.15] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} className="absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-primary/20 blur-[150px]" />
        <motion.div animate={{ scale: [1, 1.15, 1], opacity: [0.1, 0.25, 0.1] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }} className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-accent/20 blur-[150px]" />
        <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.05, 0.15, 0.05] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 2 }} className="absolute top-1/3 left-1/2 h-[300px] w-[300px] -translate-x-1/2 rounded-full bg-success/10 blur-[120px]" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center text-center w-full max-w-lg">
        <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", duration: 0.8, bounce: 0.4 }} className="mb-8 relative">
          <div className="flex h-24 w-24 items-center justify-center rounded-3xl gradient-primary shadow-2xl shadow-primary/40 animate-glow">
            <span className="text-5xl font-display font-bold text-primary-foreground">N</span>
          </div>
          <div className="absolute inset-0 rounded-3xl gradient-primary opacity-20 blur-xl animate-pulse-glow" />
        </motion.div>

        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-3 font-display text-5xl font-bold tracking-tight text-foreground">
          Nex<span className="gradient-text">Wallet</span>
        </motion.h1>

        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="mb-12 max-w-sm text-lg text-muted-foreground leading-relaxed">
          Your gateway to multi-chain crypto. Buy, swap, and manage digital assets effortlessly.
        </motion.p>

        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-2 gap-3 w-full">
          {features.map((feature, i) => (
            <motion.div key={i} variants={itemVariants} whileHover={{ scale: 1.03, y: -2 }}
              className="glass-card gradient-border flex flex-col items-start gap-3 rounded-2xl px-4 py-4 text-left cursor-default">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-accent/20">
                <feature.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{feature.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{feature.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="relative z-10 w-full max-w-sm space-y-3 mt-8">
        <Button onClick={() => navigate("/signup")} className="w-full gradient-primary h-14 rounded-2xl text-base font-semibold text-primary-foreground shadow-xl shadow-primary/25 hover:shadow-primary/40 transition-all duration-300 hover:scale-[1.02]" size="lg">
          Get Started <ArrowRight className="ml-1 h-5 w-5" />
        </Button>
        <Button variant="ghost" onClick={() => navigate("/login")} className="w-full text-muted-foreground hover:text-foreground h-12">
          I already have a wallet
        </Button>
        <Button variant="ghost" onClick={() => navigate("/import-wallet")} className="w-full text-primary/80 hover:text-primary h-10 text-sm">
          <Download className="mr-2 h-4 w-4" /> Connect Existing Wallet
        </Button>

        <div className="flex items-start gap-2 rounded-xl bg-secondary/30 border border-border/50 p-3 mt-2">
          <Shield className="h-4 w-4 text-success shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            NetWallet is a <strong className="text-foreground">non-custodial</strong> platform. We do not store private keys or user funds.
          </p>
        </div>

        <div className="flex justify-center gap-4 pt-2 flex-wrap">
          <button onClick={() => navigate("/about")} className="text-xs text-muted-foreground hover:text-foreground">About</button>
          <button onClick={() => navigate("/privacy")} className="text-xs text-muted-foreground hover:text-foreground">Privacy</button>
          <button onClick={() => navigate("/terms")} className="text-xs text-muted-foreground hover:text-foreground">Terms</button>
          <button onClick={() => navigate("/risk")} className="text-xs text-muted-foreground hover:text-foreground">Risk</button>
          <a href="mailto:support@netwallet.app" className="text-xs text-muted-foreground hover:text-foreground">Contact</a>
        </div>
        <p className="text-center text-[10px] text-muted-foreground/60 leading-relaxed pt-1">
          NetWallet is a technology platform and does not provide financial, investment, or custodial services.<br />
          © NetWallet. All rights reserved.
        </p>
      </motion.div>
    </div>
  );
};

export default Welcome;
