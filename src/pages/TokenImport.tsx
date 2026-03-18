import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Plus, Search, Check, AlertCircle } from "lucide-react";
import { SUPPORTED_NETWORKS } from "@/lib/networks";
import { useWallet } from "@/contexts/WalletContext";
import BottomNav from "@/components/BottomNav";
import { toast } from "sonner";

interface CustomToken {
  symbol: string;
  name: string;
  address: string;
  decimals: number;
  chainId: number;
  networkName: string;
}

const STORAGE_KEY = 'nexwallet_custom_tokens';

function getCustomTokens(): CustomToken[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch { return []; }
}

function saveCustomToken(token: CustomToken) {
  const tokens = getCustomTokens();
  if (tokens.some(t => t.address.toLowerCase() === token.address.toLowerCase() && t.chainId === token.chainId)) {
    throw new Error('Token already imported');
  }
  tokens.push(token);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
}

const TokenImport = () => {
  const navigate = useNavigate();
  const { selectedNetwork } = useWallet();
  const [contractAddress, setContractAddress] = useState('');
  const [selectedChain, setSelectedChain] = useState(selectedNetwork);
  const [tokenName, setTokenName] = useState('');
  const [tokenSymbol, setTokenSymbol] = useState('');
  const [tokenDecimals, setTokenDecimals] = useState('18');
  const [importedTokens, setImportedTokens] = useState<CustomToken[]>(getCustomTokens());
  const [status, setStatus] = useState<'idle' | 'validating' | 'ready' | 'error'>('idle');

  const isValidAddress = /^0x[a-fA-F0-9]{40}$/.test(contractAddress);

  const handleValidate = () => {
    if (!isValidAddress) {
      setStatus('error');
      return;
    }
    setStatus('validating');
    // Simulate validation - in production this would call the contract
    setTimeout(() => {
      if (tokenName && tokenSymbol) {
        setStatus('ready');
      } else {
        setStatus('ready');
        if (!tokenName) setTokenName('Custom Token');
        if (!tokenSymbol) setTokenSymbol('TKN');
      }
    }, 1000);
  };

  const handleImport = () => {
    const network = SUPPORTED_NETWORKS.find(n => n.id === selectedChain);
    if (!network) return;
    
    try {
      const token: CustomToken = {
        symbol: tokenSymbol || 'TKN',
        name: tokenName || 'Custom Token',
        address: contractAddress,
        decimals: parseInt(tokenDecimals) || 18,
        chainId: network.chainId,
        networkName: network.name,
      };
      saveCustomToken(token);
      setImportedTokens(getCustomTokens());
      toast.success(`${token.symbol} imported successfully`);
      setContractAddress('');
      setTokenName('');
      setTokenSymbol('');
      setTokenDecimals('18');
      setStatus('idle');
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="relative z-10 px-6 pt-6">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="text-muted-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-display text-xl font-bold text-foreground">Import Token</h1>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {/* Network selector */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <p className="text-sm font-medium text-foreground">Network</p>
            <div className="flex flex-wrap gap-2">
              {SUPPORTED_NETWORKS.filter(n => !n.isTestnet).map(n => (
                <button
                  key={n.id}
                  onClick={() => setSelectedChain(n.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                    selectedChain === n.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary/50 text-muted-foreground hover:bg-secondary'
                  }`}
                >
                  {n.name}
                </button>
              ))}
            </div>
          </div>

          {/* Contract address */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <p className="text-sm font-medium text-foreground">Contract Address</p>
            <Input
              placeholder="0x..."
              value={contractAddress}
              onChange={e => { setContractAddress(e.target.value); setStatus('idle'); }}
              className="bg-secondary/30 border-border/50 rounded-xl font-mono text-sm"
            />
            {status === 'error' && (
              <div className="flex items-center gap-2 text-destructive text-xs">
                <AlertCircle className="h-3 w-3" />
                Invalid contract address
              </div>
            )}
          </div>

          {/* Token details */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <p className="text-sm font-medium text-foreground">Token Details</p>
            <div className="grid grid-cols-2 gap-3">
              <Input
                placeholder="Token Name"
                value={tokenName}
                onChange={e => setTokenName(e.target.value)}
                className="bg-secondary/30 border-border/50 rounded-xl text-sm"
              />
              <Input
                placeholder="Symbol"
                value={tokenSymbol}
                onChange={e => setTokenSymbol(e.target.value)}
                className="bg-secondary/30 border-border/50 rounded-xl text-sm"
              />
            </div>
            <Input
              placeholder="Decimals (default: 18)"
              value={tokenDecimals}
              onChange={e => setTokenDecimals(e.target.value)}
              className="bg-secondary/30 border-border/50 rounded-xl text-sm"
              type="number"
            />
          </div>

          {status !== 'ready' ? (
            <Button
              onClick={handleValidate}
              disabled={!contractAddress || status === 'validating'}
              className="w-full h-12 rounded-2xl gradient-primary text-primary-foreground font-semibold"
            >
              {status === 'validating' ? (
                <><Search className="h-4 w-4 mr-2 animate-spin" /> Validating...</>
              ) : (
                <><Search className="h-4 w-4 mr-2" /> Validate Token</>
              )}
            </Button>
          ) : (
            <Button
              onClick={handleImport}
              className="w-full h-12 rounded-2xl gradient-primary text-primary-foreground font-semibold"
            >
              <Plus className="h-4 w-4 mr-2" /> Import Token
            </Button>
          )}

          {/* Imported tokens list */}
          {importedTokens.length > 0 && (
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <p className="text-sm font-medium text-foreground">Imported Tokens</p>
              <div className="space-y-2">
                {importedTokens.map((t, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-secondary/30">
                    <div>
                      <span className="text-sm font-medium text-foreground">{t.symbol}</span>
                      <span className="text-xs text-muted-foreground ml-2">{t.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{t.networkName}</span>
                      <Check className="h-3 w-3 text-success" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
      <BottomNav />
    </div>
  );
};

export default TokenImport;
