import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, Zap, Globe } from "lucide-react";

const Welcome = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-between bg-background px-6 py-12">
      {/* Background gradient orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/20 blur-[120px] animate-pulse-glow" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-accent/20 blur-[120px] animate-pulse-glow" style={{ animationDelay: '1.5s' }} />
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center text-center">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", duration: 0.8 }}
          className="mb-8 flex h-20 w-20 items-center justify-center rounded-2xl gradient-primary shadow-lg shadow-primary/30"
        >
          <span className="text-4xl font-display font-bold text-primary-foreground">N</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-3 font-display text-4xl font-bold tracking-tight text-foreground"
        >
          NexWallet
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mb-12 max-w-xs text-lg text-muted-foreground"
        >
          Your gateway to multi-chain crypto. Buy, swap, and manage digital assets effortlessly.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex w-full max-w-sm flex-col gap-3"
        >
          {[
            { icon: Shield, text: "Self-custody & secure" },
            { icon: Globe, text: "Multi-chain support" },
            { icon: Zap, text: "Instant cross-chain swaps" },
          ].map((feature, i) => (
            <div key={i} className="glass-card flex items-center gap-3 rounded-xl px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                <feature.icon className="h-4 w-4 text-primary" />
              </div>
              <span className="text-sm font-medium text-foreground">{feature.text}</span>
            </div>
          ))}
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="relative z-10 w-full max-w-sm space-y-3"
      >
        <Button
          onClick={() => navigate("/signup")}
          className="w-full gradient-primary h-13 rounded-xl text-base font-semibold text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow"
          size="lg"
        >
          Get Started <ArrowRight className="ml-1 h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          onClick={() => navigate("/signup")}
          className="w-full text-muted-foreground hover:text-foreground"
        >
          I already have a wallet
        </Button>
      </motion.div>
    </div>
  );
};

export default Welcome;
