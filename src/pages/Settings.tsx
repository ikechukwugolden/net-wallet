import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SUPPORTED_NETWORKS } from "@/lib/networks";
import { ArrowLeft, User, Shield, Globe, DollarSign, Eye, EyeOff, Copy, Plus, CreditCard, ChevronRight, LogOut, Lock, Wallet, Check, Edit2 } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useWallet } from "@/contexts/WalletContext";
import { clearWalletStorage } from "@/lib/wallet";
import { isBiometricSupported, isBiometricEnabled, enableBiometric, disableBiometric } from "@/lib/biometric";

const Settings = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { wallet, address, lock, accounts, activeAccount, switchAccount, addAccount, renameAccount } = useWallet();
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [showSeed, setShowSeed] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [currency, setCurrency] = useState('USD');
  const [showAddNetwork, setShowAddNetwork] = useState(false);
  const [newAccountName, setNewAccountName] = useState('');
  const [newAccountChain, setNewAccountChain] = useState<'evm' | 'btc'>('evm');
  const [walletPassword, setWalletPassword] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [bioEnabled, setBioEnabled] = useState(isBiometricEnabled());
  const [bioPassword, setBioPassword] = useState('');
  const bioSupported = isBiometricSupported();

  const sections = [
    { id: 'wallets', label: 'Wallets', icon: Wallet, desc: `${accounts.length || 1} account${accounts.length === 1 ? '' : 's'}` },
    { id: 'profile', label: 'Profile', icon: User, desc: 'Email & account info' },
    { id: 'security', label: 'Security', icon: Shield, desc: 'Seed phrase & private key' },
    { id: 'networks', label: 'Networks', icon: Globe, desc: 'Manage chains' },
    { id: 'currency', label: 'Currency', icon: DollarSign, desc: 'Display preferences' },
    { id: 'card', label: 'Virtual Card', icon: CreditCard, desc: 'Crypto debit card' },
  ];

  const handleLogout = async () => {
    lock();
    await signOut();
    navigate("/");
  };

  const handleLock = () => {
    lock();
    toast.success("Wallet locked");
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'wallets':
        return (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground leading-relaxed mb-2">
              Multiple accounts derived from the same recovery phrase using BIP44 / BIP84. Switching is instant and uses no network fee.
            </p>
            {accounts.map(acc => (
              <div key={acc.id} className={`glass-card rounded-2xl p-4 ${activeAccount?.id === acc.id ? 'border border-primary/40' : ''}`}>
                <div className="flex items-center gap-3">
                  <div className={`h-9 w-9 rounded-xl flex items-center justify-center text-[10px] font-bold ${acc.chainType === 'btc' ? 'bg-warning/15 text-warning' : 'bg-primary/15 text-primary'}`}>
                    {acc.chainType === 'btc' ? 'BTC' : 'EVM'}
                  </div>
                  <div className="flex-1 min-w-0">
                    {renamingId === acc.id ? (
                      <div className="flex items-center gap-2">
                        <Input value={renameValue} onChange={e => setRenameValue(e.target.value)}
                          className="h-8 bg-secondary/50 border-border text-foreground text-sm" autoFocus />
                        <button
                          onClick={async () => {
                            if (!walletPassword) return toast.error('Enter your wallet password below first');
                            const ok = await renameAccount(acc.id, renameValue.trim() || acc.name, walletPassword);
                            if (ok) { toast.success('Renamed'); setRenamingId(null); }
                            else toast.error('Wrong password');
                          }}
                          className="h-8 px-2 rounded-lg bg-primary/10 text-primary text-xs font-medium"
                        >Save</button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground truncate">{acc.name}</p>
                        <button onClick={() => { setRenamingId(acc.id); setRenameValue(acc.name); }}>
                          <Edit2 className="h-3 w-3 text-muted-foreground" />
                        </button>
                      </div>
                    )}
                    <p className="text-[11px] font-mono text-muted-foreground truncate">{acc.address}</p>
                  </div>
                  {activeAccount?.id === acc.id ? (
                    <Check className="h-4 w-4 text-success shrink-0" />
                  ) : (
                    <button onClick={() => switchAccount(acc.id)} className="text-xs text-primary font-medium px-2 py-1 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors">
                      Use
                    </button>
                  )}
                </div>
              </div>
            ))}

            <div className="glass-card rounded-2xl p-4 space-y-3">
              <p className="text-sm font-medium text-foreground">Add new account</p>
              <div className="flex gap-2">
                <button onClick={() => setNewAccountChain('evm')}
                  className={`flex-1 rounded-xl py-2 text-xs font-medium ${newAccountChain === 'evm' ? 'bg-primary text-primary-foreground' : 'bg-secondary/50 text-muted-foreground'}`}>
                  Ethereum / EVM
                </button>
                <button onClick={() => setNewAccountChain('btc')}
                  className={`flex-1 rounded-xl py-2 text-xs font-medium ${newAccountChain === 'btc' ? 'bg-warning text-background' : 'bg-secondary/50 text-muted-foreground'}`}>
                  Bitcoin
                </button>
              </div>
              <Input
                placeholder="Account name (optional)"
                value={newAccountName}
                onChange={e => setNewAccountName(e.target.value)}
                className="h-10 bg-secondary/50 border-border text-foreground text-sm"
              />
              <Input
                type="password"
                placeholder="Wallet password (to unlock vault)"
                value={walletPassword}
                onChange={e => setWalletPassword(e.target.value)}
                className="h-10 bg-secondary/50 border-border text-foreground text-sm"
              />
              <Button
                disabled={busy || !walletPassword}
                onClick={async () => {
                  setBusy(true);
                  const fresh = await addAccount(newAccountChain, newAccountName.trim(), walletPassword);
                  setBusy(false);
                  if (!fresh) return toast.error('Wrong password or vault not found');
                  toast.success(`Added ${fresh.name}`);
                  setNewAccountName('');
                }}
                className="w-full gradient-primary h-11 rounded-xl text-sm font-semibold text-primary-foreground"
              >
                <Plus className="mr-1 h-4 w-4" /> {busy ? 'Deriving...' : 'Create account'}
              </Button>
              <p className="text-[10px] text-muted-foreground/70 leading-relaxed">
                Derived from your existing recovery phrase. The phrase is decrypted locally and never sent anywhere.
              </p>
            </div>
          </div>
        );

      case 'profile': {
        const displayAddress = activeAccount?.address || address;
        const displayLabel = activeAccount
          ? `${activeAccount.name} • ${activeAccount.chainType.toUpperCase()}`
          : 'Wallet Address';
        return (
          <div className="space-y-4">
            <div className="glass-card rounded-2xl p-5">
              <p className="text-sm text-muted-foreground mb-1">Email</p>
              <p className="text-foreground font-medium">{user?.email || 'N/A'}</p>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <p className="text-sm text-muted-foreground mb-2">{displayLabel}</p>
              <div className="flex items-center gap-2">
                <p className="text-foreground font-mono text-xs break-all flex-1">{displayAddress || 'No wallet'}</p>
                {displayAddress && (
                  <button onClick={() => { navigator.clipboard.writeText(displayAddress); toast.success("Copied!"); }} className="shrink-0">
                    <Copy className="h-4 w-4 text-primary" />
                  </button>
                )}
              </div>
            </div>
            {accounts.length > 1 && (
              <div className="glass-card rounded-2xl p-5 space-y-2">
                <p className="text-sm text-muted-foreground mb-1">All your wallets</p>
                {accounts.map(acc => (
                  <div key={acc.id} className="flex items-center gap-2 rounded-xl bg-secondary/40 px-3 py-2">
                    <div className={`h-7 w-7 rounded-lg flex items-center justify-center text-[10px] font-bold ${acc.chainType === 'btc' ? 'bg-warning/15 text-warning' : 'bg-primary/15 text-primary'}`}>
                      {acc.chainType === 'btc' ? 'BTC' : 'EVM'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-foreground font-medium truncate">{acc.name}</p>
                      <p className="text-[10px] text-muted-foreground font-mono truncate">{acc.address}</p>
                    </div>
                    <button onClick={() => { navigator.clipboard.writeText(acc.address); toast.success("Copied!"); }} className="shrink-0">
                      <Copy className="h-3.5 w-3.5 text-primary" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }

      case 'security':
        return (
          <div className="space-y-4">
            {wallet?.mnemonic && (
              <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <p className="font-medium text-foreground">Secret Recovery Phrase</p>
                  <button onClick={() => setShowSeed(!showSeed)}>
                    {showSeed ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                  </button>
                </div>
                {showSeed ? (
                  <div className="grid grid-cols-3 gap-2">
                    {wallet.mnemonic.split(' ').map((w, i) => (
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
            )}
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-medium text-foreground">Private Key</p>
                  {activeAccount && (
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      For {activeAccount.name} ({activeAccount.chainType.toUpperCase()})
                    </p>
                  )}
                </div>
                <button onClick={() => setShowKey(!showKey)}>
                  {showKey ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                </button>
              </div>
              {showKey && (activeAccount?.privateKey || wallet?.privateKey) ? (
                <div className="flex items-center gap-2">
                  <p className="font-mono text-xs text-foreground break-all flex-1">{activeAccount?.privateKey || wallet?.privateKey}</p>
                  <button onClick={() => { navigator.clipboard.writeText(activeAccount?.privateKey || wallet!.privateKey); toast.success("Copied!"); }}>
                    <Copy className="h-4 w-4 text-primary shrink-0" />
                  </button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Tap the eye icon to reveal your private key.</p>
              )}
            </div>
            <Button onClick={handleLock} variant="outline" className="w-full border-border text-foreground rounded-xl h-12">
              <Lock className="mr-2 h-4 w-4" /> Lock Wallet Now
            </Button>

            {bioSupported && (
              <div className="glass-card rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-foreground text-sm">Biometric unlock</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                      Use Face ID, Touch ID, or Windows Hello to unlock without typing your password. Your password remains required to disable this.
                    </p>
                  </div>
                  <span className={`text-[10px] uppercase tracking-wide px-2 py-1 rounded-full ${bioEnabled ? 'bg-success/10 text-success' : 'bg-secondary/50 text-muted-foreground'}`}>
                    {bioEnabled ? 'On' : 'Off'}
                  </span>
                </div>
                {!bioEnabled ? (
                  <>
                    <Input
                      type="password"
                      placeholder="Confirm wallet password"
                      value={bioPassword}
                      onChange={e => setBioPassword(e.target.value)}
                      className="h-10 bg-secondary/50 border-border text-foreground text-sm"
                    />
                    <Button
                      disabled={!bioPassword}
                      onClick={async () => {
                        try {
                          await enableBiometric(bioPassword);
                          setBioEnabled(true);
                          setBioPassword('');
                          toast.success('Biometric unlock enabled');
                        } catch (e: any) {
                          toast.error(e?.message || 'Could not enable biometrics');
                        }
                      }}
                      className="w-full h-10 rounded-xl gradient-primary text-primary-foreground text-sm font-semibold"
                    >
                      Enable biometric unlock
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={() => { disableBiometric(); setBioEnabled(false); toast.success('Biometric unlock disabled'); }}
                    variant="outline"
                    className="w-full h-10 rounded-xl border-border text-sm"
                  >
                    Disable biometric unlock
                  </Button>
                )}
              </div>
            )}
          </div>
        );

      case 'networks':
        return (
          <div className="space-y-3">
            {SUPPORTED_NETWORKS.map(n => (
              <div key={n.id} className="glass-card rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground text-sm">{n.name}</p>
                  <p className="text-xs text-muted-foreground">Chain ID: {n.chainId} • {n.symbol}</p>
                </div>
                <div className="h-2 w-2 rounded-full bg-success" />
              </div>
            ))}
          </div>
        );

      case 'currency':
        return (
          <div className="space-y-2">
            {[{ code: 'USD', label: 'US Dollar', symbol: '$' }, { code: 'NGN', label: 'Nigerian Naira', symbol: '₦' }, { code: 'EUR', label: 'Euro', symbol: '€' }].map(c => (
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
                  <div><p className="text-[10px] text-muted-foreground uppercase">Cardholder</p><p className="text-sm text-foreground font-medium">WALLET USER</p></div>
                  <div><p className="text-[10px] text-muted-foreground uppercase">Expires</p><p className="text-sm text-foreground font-medium">12/28</p></div>
                </div>
              </div>
            </div>
            <div className="glass-card rounded-2xl p-6 text-center">
              <div className="inline-flex items-center gap-2 rounded-full bg-warning/10 px-4 py-2 text-sm font-medium text-warning mb-3">🚀 Coming Soon</div>
              <p className="text-sm text-muted-foreground">Spend your crypto anywhere with our virtual debit card.</p>
            </div>
          </div>
        );

      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="relative z-10 px-6 pt-6">
        <div className="flex items-center gap-3 mb-6">
          {activeSection && (
            <Button variant="ghost" size="icon" onClick={() => setActiveSection(null)} className="text-muted-foreground">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          <h1 className="font-display text-xl font-bold text-foreground">
            {activeSection ? sections.find(s => s.id === activeSection)?.label : 'Settings'}
          </h1>
        </div>

        {!activeSection ? (
          <div className="space-y-2">
            {sections.map((s, i) => (
              <motion.button key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                onClick={() => setActiveSection(s.id)} className="glass-card w-full rounded-xl p-4 flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10"><s.icon className="h-5 w-5 text-primary" /></div>
                <div className="flex-1 text-left"><p className="text-sm font-medium text-foreground">{s.label}</p><p className="text-xs text-muted-foreground">{s.desc}</p></div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </motion.button>
            ))}
            <button onClick={handleLogout} className="mt-6 flex items-center gap-2 w-full justify-center text-sm text-destructive py-3">
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>{renderSection()}</motion.div>
        )}
      </div>

      <BottomNav />
    </div>
  );
};

export default Settings;
