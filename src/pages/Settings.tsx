import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NETWORKS, SEED_PHRASE, MOCK_WALLET_ADDRESS } from "@/data/mock";
import { ArrowLeft, User, Shield, Globe, DollarSign, Eye, EyeOff, Copy, Plus, CreditCard, ChevronRight, LogOut } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { toast } from "sonner";

const Settings = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [showSeed, setShowSeed] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [currency, setCurrency] = useState('USD');
  const [showAddNetwork, setShowAddNetwork] = useState(false);

  const sections = [
    { id: 'profile', label: 'Profile', icon: User, desc: 'Email & account info' },
    { id: 'security', label: 'Security', icon: Shield, desc: 'Seed phrase & private key' },
    { id: 'networks', label: 'Networks', icon: Globe, desc: 'Manage chains & custom networks' },
    { id: 'currency', label: 'Currency', icon: DollarSign, desc: 'Display preferences' },
    { id: 'card', label: 'Virtual Card', icon: CreditCard, desc: 'Crypto debit card' },
  ];

  const renderSection = () => {
    switch (activeSection) {
      case 'profile':
        return (
          <div className="space-y-4">
            <div className="glass-card rounded-2xl p-5">
              <p className="text-sm text-muted-foreground mb-1">Email</p>
              <p className="text-foreground font-medium">user@nexwallet.app</p>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <p className="text-sm text-muted-foreground mb-1">Wallet Address</p>
              <div className="flex items-center gap-2">
                <p className="text-foreground font-mono text-xs truncate flex-1">{MOCK_WALLET_ADDRESS}</p>
                <button onClick={() => { navigator.clipboard.writeText(MOCK_WALLET_ADDRESS); toast.success("Copied!"); }} className="shrink-0">
                  <Copy className="h-4 w-4 text-primary" />
                </button>
              </div>
            </div>
          </div>
        );

      case 'security':
        return (
          <div className="space-y-4">
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="font-medium text-foreground">Secret Recovery Phrase</p>
                <button onClick={() => setShowSeed(!showSeed)}>
                  {showSeed ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                </button>
              </div>
              {showSeed ? (
                <div className="grid grid-cols-3 gap-2">
                  {SEED_PHRASE.map((w, i) => (
                    <div key={i} className="flex items-center gap-1.5 rounded-lg bg-secondary/50 px-2.5 py-2 text-xs">
                      <span className="text-muted-foreground">{i + 1}.</span>
                      <span className="text-foreground font-medium">{w}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Tap the eye icon to reveal your recovery phrase.</p>
              )}
            </div>
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="font-medium text-foreground">Private Key</p>
                <button onClick={() => setShowKey(!showKey)}>
                  {showKey ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                </button>
              </div>
              {showKey ? (
                <div className="flex items-center gap-2">
                  <p className="font-mono text-xs text-foreground break-all">0x4a8b...c9d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0</p>
                  <button onClick={() => toast.success("Copied!")}>
                    <Copy className="h-4 w-4 text-primary shrink-0" />
                  </button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Tap the eye icon to reveal your private key.</p>
              )}
            </div>
          </div>
        );

      case 'networks':
        return (
          <div className="space-y-3">
            {NETWORKS.map(n => (
              <div key={n.id} className="glass-card rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground text-sm">{n.name}</p>
                  <p className="text-xs text-muted-foreground">Chain ID: {n.chainId} • {n.symbol}</p>
                </div>
                <div className="h-2 w-2 rounded-full bg-success" />
              </div>
            ))}
            {!showAddNetwork ? (
              <button onClick={() => setShowAddNetwork(true)} className="glass-card rounded-2xl p-4 flex items-center gap-3 w-full text-primary">
                <Plus className="h-5 w-5" />
                <span className="text-sm font-medium">Add Custom Network</span>
              </button>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-2xl p-5 space-y-3">
                <p className="font-medium text-foreground text-sm mb-2">Add Custom Network</p>
                {['Network Name', 'RPC URL', 'Chain ID', 'Symbol', 'Block Explorer URL'].map(field => (
                  <Input key={field} placeholder={field} className="bg-secondary/50 border-border text-foreground text-sm h-10 rounded-xl placeholder:text-muted-foreground/40" />
                ))}
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1 border-border text-foreground" onClick={() => setShowAddNetwork(false)}>Cancel</Button>
                  <Button className="flex-1 gradient-primary text-primary-foreground" onClick={() => { setShowAddNetwork(false); toast.success("Network added!"); }}>Add</Button>
                </div>
              </motion.div>
            )}
          </div>
        );

      case 'currency':
        return (
          <div className="space-y-2">
            {[{ code: 'USD', label: 'US Dollar', symbol: '$' }, { code: 'NGN', label: 'Nigerian Naira', symbol: '₦' }, { code: 'EUR', label: 'Euro', symbol: '€' }, { code: 'GBP', label: 'British Pound', symbol: '£' }].map(c => (
              <button
                key={c.code}
                onClick={() => setCurrency(c.code)}
                className={`glass-card w-full rounded-xl p-4 flex items-center justify-between transition-colors ${currency === c.code ? 'border border-primary' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">{c.symbol}</span>
                  <div className="text-left">
                    <p className="text-sm font-medium text-foreground">{c.code}</p>
                    <p className="text-xs text-muted-foreground">{c.label}</p>
                  </div>
                </div>
                {currency === c.code && <div className="h-2 w-2 rounded-full bg-primary" />}
              </button>
            ))}
          </div>
        );

      case 'card':
        return (
          <div>
            <div className="relative glass-card rounded-2xl p-6 mb-4 overflow-hidden">
              <div className="gradient-primary absolute inset-0 opacity-30" />
              <div className="relative z-10">
                <p className="text-xs text-primary-foreground/60 font-medium mb-6">NexWallet</p>
                <p className="font-mono text-xl text-foreground tracking-[0.2em] mb-6">•••• •••• •••• 4829</p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase">Cardholder</p>
                    <p className="text-sm text-foreground font-medium">WALLET USER</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase">Expires</p>
                    <p className="text-sm text-foreground font-medium">12/28</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="glass-card rounded-2xl p-6 text-center">
              <div className="inline-flex items-center gap-2 rounded-full bg-warning/10 px-4 py-2 text-sm font-medium text-warning mb-3">
                🚀 Coming Soon
              </div>
              <p className="text-sm text-muted-foreground">Spend your crypto anywhere with our virtual debit card. Convert and pay in real-time.</p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="relative z-10 px-6 pt-6">
        <div className="flex items-center gap-3 mb-6">
          {activeSection ? (
            <Button variant="ghost" size="icon" onClick={() => setActiveSection(null)} className="text-muted-foreground">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          ) : null}
          <h1 className="font-display text-xl font-bold text-foreground">
            {activeSection ? sections.find(s => s.id === activeSection)?.label : 'Settings'}
          </h1>
        </div>

        {!activeSection ? (
          <div className="space-y-2">
            {sections.map((s, i) => (
              <motion.button
                key={s.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => setActiveSection(s.id)}
                className="glass-card w-full rounded-xl p-4 flex items-center gap-4"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                  <s.icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium text-foreground">{s.label}</p>
                  <p className="text-xs text-muted-foreground">{s.desc}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </motion.button>
            ))}

            <button onClick={() => navigate("/")} className="mt-6 flex items-center gap-2 w-full justify-center text-sm text-destructive py-3">
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            {renderSection()}
          </motion.div>
        )}
      </div>

      <BottomNav />
    </div>
  );
};

export default Settings;
