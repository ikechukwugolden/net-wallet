import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Shield, Globe, Zap, Lock } from "lucide-react";
import { motion } from "framer-motion";

const About = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background px-6 py-6">
      <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="text-muted-foreground mb-6">
        <ArrowLeft className="h-5 w-5" />
      </Button>

      <div className="text-center mb-8">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary shadow-lg">
          <span className="text-3xl font-display font-bold text-primary-foreground">N</span>
        </div>
        <h1 className="font-display text-3xl font-bold text-foreground mb-2">NexWallet</h1>
        <p className="text-muted-foreground">Your gateway to multi-chain crypto</p>
      </div>

      <div className="space-y-4 mb-8">
        {[
          { icon: Shield, title: 'Self-Custody', desc: 'Your keys, your crypto. Private keys never leave your device.' },
          { icon: Globe, title: 'Multi-Chain', desc: 'Support for Ethereum, BNB Chain, Polygon, and more.' },
          { icon: Zap, title: 'Fast Transactions', desc: 'Send, receive, and swap crypto in seconds.' },
          { icon: Lock, title: 'Enterprise Security', desc: 'AES-256-GCM encryption, auto-lock, and phishing protection.' },
        ].map((f, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="glass-card rounded-2xl p-4 flex items-start gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 shrink-0">
              <f.icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-foreground text-sm">{f.title}</p>
              <p className="text-xs text-muted-foreground">{f.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="text-center space-y-2">
        <p className="text-xs text-muted-foreground">Version 1.0.0 (MVP)</p>
        <div className="flex justify-center gap-4">
          <button onClick={() => navigate("/privacy")} className="text-xs text-primary">Privacy Policy</button>
          <button onClick={() => navigate("/terms")} className="text-xs text-primary">Terms of Service</button>
        </div>
      </div>
    </div>
  );
};

export default About;
