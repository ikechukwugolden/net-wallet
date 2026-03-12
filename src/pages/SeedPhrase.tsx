import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SEED_PHRASE } from "@/data/mock";
import { ArrowLeft, Copy, Check, ShieldAlert, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

const SeedPhrase = () => {
  const navigate = useNavigate();
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(SEED_PHRASE.join(' '));
    setCopied(true);
    toast.success("Seed phrase copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background px-6 py-6">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-warning/10 blur-[120px]" />
      </div>

      <Button variant="ghost" size="icon" onClick={() => navigate("/signup")} className="relative z-10 self-start text-muted-foreground">
        <ArrowLeft className="h-5 w-5" />
      </Button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 mx-auto w-full max-w-sm flex-1 pt-4"
      >
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-warning/10">
          <ShieldAlert className="h-7 w-7 text-warning" />
        </div>
        <h1 className="mb-2 font-display text-2xl font-bold text-foreground">Your Secret Phrase</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          Write these 12 words down in order. Never share them with anyone. This is the only way to recover your wallet.
        </p>

        <div className="relative mb-4">
          <div className="glass-card rounded-2xl p-4 grid grid-cols-3 gap-2">
            {SEED_PHRASE.map((word, i) => (
              <div key={i} className="flex items-center gap-2 rounded-lg bg-secondary/50 px-3 py-2.5">
                <span className="text-xs text-muted-foreground w-4">{i + 1}.</span>
                <span className={`text-sm font-medium ${revealed ? 'text-foreground' : 'text-transparent select-none'}`}
                  style={!revealed ? { textShadow: '0 0 8px hsl(var(--foreground))' } : {}}>
                  {word}
                </span>
              </div>
            ))}
          </div>
          {!revealed && (
            <div className="absolute inset-0 flex items-center justify-center rounded-2xl glass-card-strong">
              <Button variant="ghost" onClick={() => setRevealed(true)} className="text-foreground gap-2">
                <Eye className="h-5 w-5" /> Tap to reveal
              </Button>
            </div>
          )}
        </div>

        <div className="flex gap-2 mb-8">
          {revealed && (
            <Button variant="outline" onClick={handleCopy} className="flex-1 border-border text-foreground">
              {copied ? <Check className="mr-1 h-4 w-4" /> : <Copy className="mr-1 h-4 w-4" />}
              {copied ? "Copied!" : "Copy"}
            </Button>
          )}
          {revealed && (
            <Button variant="outline" onClick={() => setRevealed(false)} className="border-border text-foreground">
              <EyeOff className="h-4 w-4" />
            </Button>
          )}
        </div>

        {revealed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <label className="flex items-start gap-3 mb-6 cursor-pointer">
              <input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} className="mt-1 h-4 w-4 rounded border-border accent-primary" />
              <span className="text-sm text-muted-foreground">I've saved my secret recovery phrase in a secure location</span>
            </label>
            <Button
              onClick={() => navigate("/dashboard")}
              className="w-full gradient-primary h-12 rounded-xl text-base font-semibold text-primary-foreground"
              disabled={!confirmed}
            >
              Continue to Wallet
            </Button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default SeedPhrase;
