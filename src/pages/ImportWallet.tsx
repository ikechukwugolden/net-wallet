import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Key, FileText, AlertTriangle } from "lucide-react";
import { importWalletFromMnemonic, importWalletFromPrivateKey, saveWalletLocally, saveVaultLocally, VaultData } from "@/lib/wallet";
import { deriveEvmAccount, deriveBtcAccount } from "@/lib/hd";
import { useWallet } from "@/contexts/WalletContext";
import { toast } from "sonner";

const ImportWallet = () => {
  const navigate = useNavigate();
  const { setWallet } = useWallet();
  const [method, setMethod] = useState<'mnemonic' | 'privateKey'>('mnemonic');
  const [input, setInput] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleImport = async () => {
    if (!input.trim() || !password) return;
    setLoading(true);
    try {
      if (method === 'mnemonic') {
        const data = importWalletFromMnemonic(input);
        setWallet(data);
        // Build HD vault with EVM + BTC accounts derived from the imported phrase
        const evm = await deriveEvmAccount(data.mnemonic, 0);
        const btc = await deriveBtcAccount(data.mnemonic, 0);
        const vault: VaultData = { mnemonic: data.mnemonic, accounts: [evm, btc] };
        await saveVaultLocally(vault, password);
      } else {
        const data = importWalletFromPrivateKey(input);
        const walletData = { ...data, mnemonic: '' };
        setWallet(walletData);
        await saveWalletLocally(walletData, password);
      }
      toast.success("Wallet imported successfully!");
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err.message || "Failed to import wallet");
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background px-6 py-6">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-accent/15 blur-[120px]" />
      </div>

      <Button variant="ghost" size="icon" onClick={() => navigate("/")} className="relative z-10 self-start text-muted-foreground">
        <ArrowLeft className="h-5 w-5" />
      </Button>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10">
            <Key className="h-7 w-7 text-accent" />
          </div>
          <h1 className="mb-2 font-display text-2xl font-bold text-foreground">Connect Existing Wallet</h1>
          <p className="mb-6 text-muted-foreground text-sm">Connect using your recovery phrase or private key. Your keys stay encrypted on this device — NetWallet never sees them.</p>

          <div className="flex items-start gap-3 rounded-2xl bg-warning/5 border border-warning/20 p-3 mb-6">
            <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
            <p className="text-xs text-warning/80">Never enter your seed phrase or private key on untrusted sites.</p>
          </div>

          <div className="flex gap-2 mb-4">
            <button onClick={() => setMethod('mnemonic')} className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition-all ${method === 'mnemonic' ? 'gradient-primary text-primary-foreground' : 'bg-secondary/50 text-muted-foreground'}`}>
              <FileText className="h-4 w-4 inline mr-1" /> Seed Phrase
            </button>
            <button onClick={() => setMethod('privateKey')} className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition-all ${method === 'privateKey' ? 'gradient-primary text-primary-foreground' : 'bg-secondary/50 text-muted-foreground'}`}>
              <Key className="h-4 w-4 inline mr-1" /> Private Key
            </button>
          </div>

          {method === 'mnemonic' ? (
            <textarea
              placeholder="Enter your 12-word recovery phrase..."
              value={input}
              onChange={e => setInput(e.target.value)}
              className="w-full h-24 bg-secondary/50 rounded-xl px-4 py-3 text-foreground text-sm border-none outline-none focus:ring-2 focus:ring-primary placeholder:text-muted-foreground/40 resize-none mb-3"
            />
          ) : (
            <Input
              type="password"
              placeholder="Enter private key (0x...)"
              value={input}
              onChange={e => setInput(e.target.value)}
              className="mb-3 h-12 rounded-xl bg-secondary border-border text-foreground placeholder:text-muted-foreground"
            />
          )}

          <Input
            type="password"
            placeholder="Set encryption password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleImport()}
            className="mb-4 h-12 rounded-xl bg-secondary border-border text-foreground placeholder:text-muted-foreground"
          />

          <Button
            onClick={handleImport}
            className="w-full gradient-primary h-12 rounded-xl text-base font-semibold text-primary-foreground"
            disabled={!input.trim() || !password || loading}
          >
            {loading ? 'Importing...' : 'Import Wallet'}
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default ImportWallet;
