import { useState } from 'react';
import { useWallet } from '@/contexts/WalletContext';
import { hasStoredWallet } from '@/lib/wallet';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Lock } from 'lucide-react';

const UnlockScreen = () => {
  const { unlock } = useWallet();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!hasStoredWallet()) return null;

  const handleUnlock = async () => {
    setLoading(true);
    setError('');
    const success = await unlock(password);
    if (!success) {
      setError('Incorrect password');
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-background flex items-center justify-center px-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm text-center">
        <div className="mb-6 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary">
          <Lock className="h-8 w-8 text-primary-foreground" />
        </div>
        <h1 className="font-display text-2xl font-bold text-foreground mb-2">Wallet Locked</h1>
        <p className="text-muted-foreground text-sm mb-6">Enter your password to unlock</p>
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleUnlock()}
          className="mb-3 h-12 rounded-xl bg-secondary border-border text-foreground"
        />
        {error && <p className="text-destructive text-sm mb-3">{error}</p>}
        <Button
          onClick={handleUnlock}
          disabled={!password || loading}
          className="w-full gradient-primary h-12 rounded-xl text-primary-foreground font-semibold"
        >
          {loading ? 'Unlocking...' : 'Unlock'}
        </Button>
      </motion.div>
    </div>
  );
};

export default UnlockScreen;
