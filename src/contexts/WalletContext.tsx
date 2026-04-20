import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { WalletData, hasStoredWallet, loadWalletLocally, getStoredAddress, clearWalletStorage, updateLastActivity, isInactive } from '@/lib/wallet';
import { getNativeBalance } from '@/lib/blockchain';
import { SUPPORTED_NETWORKS } from '@/lib/networks';
import { useAuth } from './AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface WalletContextType {
  wallet: WalletData | null;
  address: string | null;
  isLocked: boolean;
  isLoading: boolean;
  selectedNetwork: string;
  balances: Record<string, string>; // network -> balance
  setWallet: (w: WalletData | null) => void;
  unlock: (password: string) => Promise<boolean>;
  lock: () => void;
  setSelectedNetwork: (n: string) => void;
  refreshBalances: () => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [wallet, setWalletState] = useState<WalletData | null>(null);
  const [address, setAddress] = useState<string | null>(getStoredAddress());
  const [isLocked, setIsLocked] = useState(hasStoredWallet());
  const [isLoading, setIsLoading] = useState(false);
  const [selectedNetwork, setSelectedNetwork] = useState('ethereum');
  const [balances, setBalances] = useState<Record<string, string>>({});

  const setWallet = useCallback((w: WalletData | null) => {
    setWalletState(w);
    setAddress(w?.address ?? null);
    if (w) {
      setIsLocked(false);
      updateLastActivity();
    }
  }, []);

  const unlock = async (password: string): Promise<boolean> => {
    const data = await loadWalletLocally(password);
    if (data) {
      setWallet(data);
      return true;
    }
    return false;
  };

  const lock = useCallback(() => {
    setWalletState(null);
    setIsLocked(true);
  }, []);

  // Auto-lock on inactivity
  useEffect(() => {
    if (!wallet) return;
    const interval = setInterval(() => {
      if (isInactive()) {
        lock();
      }
    }, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, [wallet, lock]);

  // Track activity
  useEffect(() => {
    if (!wallet) return;
    const handler = () => updateLastActivity();
    window.addEventListener('click', handler);
    window.addEventListener('keydown', handler);
    return () => {
      window.removeEventListener('click', handler);
      window.removeEventListener('keydown', handler);
    };
  }, [wallet]);

  // Save wallet address to profile
  useEffect(() => {
    if (user && address) {
      supabase.from('profiles').update({ wallet_address: address }).eq('user_id', user.id).then(() => {});
    }
  }, [user, address]);

  const refreshBalances = useCallback(async () => {
    if (!address) return;
    setIsLoading(true);
    try {
      const newBalances: Record<string, string> = {};
      for (const net of SUPPORTED_NETWORKS) {
        try {
          const bal = await getNativeBalance(net.id, address);
          newBalances[net.id] = bal;
        } catch {
          newBalances[net.id] = '0';
        }
      }
      setBalances(newBalances);
    } finally {
      setIsLoading(false);
    }
  }, [address]);

  // Fetch balances when wallet is unlocked
  useEffect(() => {
    if (wallet && address) {
      refreshBalances();
    }
  }, [wallet, address, refreshBalances]);

  return (
    <WalletContext.Provider
      value={{
        wallet, address, isLocked, isLoading, selectedNetwork,
        balances, setWallet, unlock, lock, setSelectedNetwork, refreshBalances,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used within WalletProvider');
  return ctx;
};

// Force full reload on HMR to keep Provider/consumer Context identity in sync
if (import.meta.hot) {
  import.meta.hot.invalidate();
}
