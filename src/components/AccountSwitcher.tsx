import { useState } from "react";
import { Wallet, ChevronDown, Plus, Check } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useWallet } from "@/contexts/WalletContext";
import { useNavigate } from "react-router-dom";

const AccountSwitcher = () => {
  const navigate = useNavigate();
  const { accounts, activeAccount, switchAccount } = useWallet();
  const [open, setOpen] = useState(false);

  if (!activeAccount) return null;

  const short = (a: string) => `${a.slice(0, 6)}...${a.slice(-4)}`;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="flex items-center gap-1.5 rounded-full bg-secondary/50 hover:bg-secondary/80 px-3 h-8 text-xs text-foreground transition-colors">
          <Wallet className="h-3 w-3 text-primary" />
          <span className="font-medium max-w-[110px] truncate">{activeAccount.name}</span>
          <ChevronDown className="h-3 w-3 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 bg-card border-border p-2">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground px-2 pt-1 pb-2">Wallets</p>
        <div className="space-y-1 max-h-72 overflow-auto">
          {accounts.map(acc => (
            <button
              key={acc.id}
              onClick={() => { switchAccount(acc.id); setOpen(false); }}
              className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-secondary/50 transition-colors ${activeAccount.id === acc.id ? 'bg-secondary/50' : ''}`}
            >
              <div className={`h-8 w-8 rounded-lg flex items-center justify-center text-[10px] font-bold ${acc.chainType === 'btc' ? 'bg-warning/15 text-warning' : 'bg-primary/15 text-primary'}`}>
                {acc.chainType === 'btc' ? 'BTC' : 'EVM'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground font-medium truncate">{acc.name}</p>
                <p className="text-xs text-muted-foreground font-mono truncate">{short(acc.address)}</p>
              </div>
              {activeAccount.id === acc.id && <Check className="h-4 w-4 text-success shrink-0" />}
            </button>
          ))}
        </div>
        <button
          onClick={() => { setOpen(false); navigate('/settings'); }}
          className="mt-2 w-full flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm text-primary hover:bg-primary/10 transition-colors"
        >
          <Plus className="h-4 w-4" /> Manage wallets
        </button>
      </PopoverContent>
    </Popover>
  );
};

export default AccountSwitcher;
