import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { useWallet } from "@/contexts/WalletContext";
import { saveWalletLocally, saveVaultLocally, VaultData } from "@/lib/wallet";
import { deriveEvmAccount, deriveBtcAccount } from "@/lib/hd";
import { toast } from "sonner";

const SetPassword = () => {
  const navigate = useNavigate();
  const { wallet } = useWallet();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSetPassword = async () => {
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords don't match");
      return;
    }
    if (!wallet) {
      toast.error("No wallet found");
      return;
    }
    setLoading(true);
    try {
      // Always create the HD vault (mnemonic-based) — derives EVM + BTC accounts
      if (wallet.mnemonic) {
        const evm = await deriveEvmAccount(wallet.mnemonic, 0);
        const btc = await deriveBtcAccount(wallet.mnemonic, 0);
        const vault: VaultData = { mnemonic: wallet.mnemonic, accounts: [evm, btc] };
        await saveVaultLocally(vault, password);
      } else {
        // Imported via private key only (no mnemonic) — fall back to single wallet
        await saveWalletLocally(wallet, password);
      }
      toast.success("Wallet encrypted and saved!");
      navigate("/dashboard");
    } catch (err) {
      toast.error("Failed to encrypt wallet");
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background px-6 py-6">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div animate={{ opacity: [0.05, 0.15, 0.05] }} transition={{ duration: 4, repeat: Infinity }} className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-success/10 blur-[120px]" />
      </div>

      <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="relative z-10 self-start text-muted-foreground">
        <ArrowLeft className="h-5 w-5" />
      </Button>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-success/10">
            <Lock className="h-7 w-7 text-success" />
          </div>
          <h1 className="mb-2 font-display text-2xl font-bold text-foreground">Encrypt Your Wallet</h1>
          <p className="mb-2 text-muted-foreground text-sm">Set a password to encrypt your private keys. This password is stored only on your device.</p>

          <div className="flex items-start gap-3 rounded-2xl bg-success/5 border border-success/20 p-3 mb-6">
            <ShieldCheck className="h-4 w-4 text-success shrink-0 mt-0.5" />
            <p className="text-xs text-success/80">Your private key is encrypted using AES-256-GCM and never leaves this device.</p>
          </div>

          <Input
            type="password"
            placeholder="Create password (min 8 chars)"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="mb-3 h-12 rounded-xl bg-secondary border-border text-foreground placeholder:text-muted-foreground"
          />
          <Input
            type="password"
            placeholder="Confirm password"
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSetPassword()}
            className="mb-4 h-12 rounded-xl bg-secondary border-border text-foreground placeholder:text-muted-foreground"
          />
          <Button
            onClick={handleSetPassword}
            className="w-full gradient-primary h-12 rounded-xl text-base font-semibold text-primary-foreground"
            disabled={!password || !confirm || loading}
          >
            {loading ? 'Encrypting...' : 'Encrypt & Continue'}
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default SetPassword;
