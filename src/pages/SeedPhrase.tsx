import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Copy, Check, ShieldAlert, Eye, EyeOff, AlertTriangle, Key, Wallet } from "lucide-react";
import { toast } from "sonner";
import { generateWallet, WalletData } from "@/lib/wallet";
import { useWallet } from "@/contexts/WalletContext";

const SeedPhrase = () => {
  const navigate = useNavigate();
  const { setWallet } = useWallet();
  const [step, setStep] = useState<'view' | 'verify'>('view');
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [walletData, setWalletData] = useState<WalletData | null>(null);

  useEffect(() => {
    const data = generateWallet();
    setWalletData(data);
  }, []);

  const seedWords = walletData?.mnemonic.split(' ') || [];
  const shortAddress = walletData ? `${walletData.address.slice(0, 6)}...${walletData.address.slice(-4)}` : '';

  const verifyIndices = useMemo(() => {
    const indices: number[] = [];
    while (indices.length < 3) {
      const r = Math.floor(Math.random() * 12);
      if (!indices.includes(r)) indices.push(r);
    }
    return indices.sort((a, b) => a - b);
  }, []);

  const [verifyInputs, setVerifyInputs] = useState<Record<number, string>>({});
  const [acknowledged, setAcknowledged] = useState(false);
  const allCorrect = verifyIndices.every(i => verifyInputs[i]?.toLowerCase().trim() === seedWords[i]);

  const handleCopy = () => {
    if (!walletData) return;
    navigator.clipboard.writeText(walletData.mnemonic);
    setCopied(true);
    toast.success("Seed phrase copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleContinue = () => {
    if (walletData) {
      setWallet(walletData);
      navigate("/set-password");
    }
  };

  if (!walletData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="h-8 w-8 rounded-full gradient-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background px-6 py-6">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div animate={{ opacity: [0.05, 0.15, 0.05] }} transition={{ duration: 4, repeat: Infinity }} className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-warning/10 blur-[120px]" />
      </div>

      <Button variant="ghost" size="icon" onClick={() => step === 'verify' ? setStep('view') : navigate("/signup")} className="relative z-10 self-start text-muted-foreground">
        <ArrowLeft className="h-5 w-5" />
      </Button>

      <AnimatePresence mode="wait">
        {step === 'view' ? (
          <motion.div key="view" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="relative z-10 mx-auto w-full max-w-sm flex-1 pt-4">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-warning/10">
              <ShieldAlert className="h-7 w-7 text-warning" />
            </div>
            <h1 className="mb-2 font-display text-2xl font-bold text-foreground">Your Secret Phrase</h1>

            <div className="flex items-start gap-3 rounded-2xl bg-destructive/5 border border-destructive/20 p-3 mb-6">
              <AlertTriangle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
              <p className="text-xs text-destructive/80 leading-relaxed">
                <strong>Never share your recovery phrase.</strong> Anyone with this phrase can access your funds. Write it down and store it securely offline.
              </p>
            </div>

            <div className="glass-card rounded-2xl p-4 mb-4 space-y-2">
              <div className="flex items-center gap-3">
                <Wallet className="h-4 w-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Wallet Address</p>
                  <p className="text-xs font-mono text-foreground">{shortAddress}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Key className="h-4 w-4 text-accent" />
                <div>
                  <p className="text-xs text-muted-foreground">Private Key</p>
                  <p className="text-xs font-mono text-foreground">{revealed ? `${walletData.privateKey.slice(0, 20)}...` : '••••••••••••••••'}</p>
                </div>
              </div>
            </div>

            <div className="relative mb-4">
              <div className="glass-card rounded-2xl p-4 grid grid-cols-3 gap-2">
                {seedWords.map((word, i) => (
                  <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: revealed ? i * 0.03 : 0 }}
                    className="flex items-center gap-2 rounded-xl bg-secondary/50 px-3 py-2.5">
                    <span className="text-xs text-muted-foreground w-4">{i + 1}.</span>
                    <span className={`text-sm font-medium ${revealed ? 'text-foreground' : 'text-transparent select-none'}`}
                      style={!revealed ? { textShadow: '0 0 8px hsl(var(--foreground))' } : {}}>
                      {word}
                    </span>
                  </motion.div>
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
                <>
                  <Button variant="outline" onClick={handleCopy} className="flex-1 border-border text-foreground rounded-xl">
                    {copied ? <Check className="mr-1 h-4 w-4" /> : <Copy className="mr-1 h-4 w-4" />}
                    {copied ? "Copied!" : "Copy"}
                  </Button>
                  <Button variant="outline" onClick={() => setRevealed(false)} className="border-border text-foreground rounded-xl">
                    <EyeOff className="h-4 w-4" />
                  </Button>
                </>
              )}
            </div>

            {revealed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Button onClick={() => setStep('verify')} className="w-full gradient-primary h-12 rounded-xl text-base font-semibold text-primary-foreground">
                  I've Saved It — Verify Now
                </Button>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div key="verify" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="relative z-10 mx-auto w-full max-w-sm flex-1 pt-4">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
              <ShieldAlert className="h-7 w-7 text-primary" />
            </div>
            <h1 className="mb-2 font-display text-2xl font-bold text-foreground">Verify Your Phrase</h1>
            <p className="mb-4 text-sm text-muted-foreground">Select the correct words to confirm you've saved your recovery phrase. NetWallet will <strong className="text-foreground">never</strong> ask for your full phrase.</p>
            <div className="flex items-start gap-2 rounded-xl bg-warning/5 border border-warning/20 p-3 mb-6">
              <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
              <p className="text-xs text-warning/80 leading-relaxed">Never share your recovery phrase. Anyone who asks for it is trying to steal your funds.</p>
            </div>

            <div className="space-y-4 mb-8">
              {verifyIndices.map(idx => (
                <div key={idx} className="glass-card rounded-2xl p-4">
                  <p className="text-sm text-muted-foreground mb-2">Word #{idx + 1}</p>
                  <input
                    type="text"
                    placeholder={`Enter word #${idx + 1}`}
                    value={verifyInputs[idx] || ''}
                    onChange={e => setVerifyInputs(prev => ({ ...prev, [idx]: e.target.value }))}
                    className="w-full bg-secondary/50 rounded-xl px-4 py-3 text-foreground text-sm font-medium border-none outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-foreground/40"
                  />
                  {verifyInputs[idx] && (
                    <p className={`text-xs mt-2 ${verifyInputs[idx]?.toLowerCase().trim() === seedWords[idx] ? 'text-success' : 'text-destructive'}`}>
                      {verifyInputs[idx]?.toLowerCase().trim() === seedWords[idx] ? '✓ Correct' : '✗ Incorrect'}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <label className="flex items-start gap-3 mb-4 cursor-pointer">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={e => setAcknowledged(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-border accent-primary"
              />
              <span className="text-xs text-muted-foreground leading-relaxed">
                I understand that losing my recovery phrase means losing access to my wallet, and that NetWallet cannot recover it for me.
              </span>
            </label>

            <Button onClick={handleContinue} className="w-full gradient-primary h-12 rounded-xl text-base font-semibold text-primary-foreground" disabled={!allCorrect || !acknowledged}>
              Continue to Set Password
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SeedPhrase;
