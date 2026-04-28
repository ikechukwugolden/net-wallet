import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  WalletData,
  hasStoredWallet,
  loadWalletLocally,
  getStoredAddress,
  updateLastActivity,
  isInactive,
  loadVaultLocally,
  saveVaultLocally,
  hasStoredVault,
  getActiveAccountId,
  setActiveAccountId as persistActiveAccountId,
  VaultData,
} from '@/lib/wallet';
import { DerivedAccount, deriveEvmAccount, deriveBtcAccount } from '@/lib/hd';
import { getNativeBalance } from '@/lib/blockchain';
import { getBtcBalance } from '@/lib/bitcoin';
import { SUPPORTED_NETWORKS, getChainKind } from '@/lib/networks';
import { useAuth } from './AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface WalletContextType {
  wallet: WalletData | null;
  address: string | null;
  isLocked: boolean;
  isLoading: boolean;
  selectedNetwork: string;
  balances: Record<string, string>; // network -> balance for active account
  setWallet: (w: WalletData | null) => void;
  unlock: (password: string) => Promise<boolean>;
  lock: () => void;
  setSelectedNetwork: (n: string) => void;
  refreshBalances: () => Promise<void>;
  // Multi-account
  accounts: DerivedAccount[];
  activeAccount: DerivedAccount | null;
  switchAccount: (accountId: string) => void;
  addAccount: (chainType: 'evm' | 'btc', name: string, password: string) => Promise<DerivedAccount | null>;
  renameAccount: (accountId: string, name: string, password: string) => Promise<boolean>;
  vaultPassword: string | null; // session-only; needed for adding accounts
  setVaultPassword: (p: string | null) => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [wallet, setWalletState] = useState<WalletData | null>(null);
  const [address, setAddress] = useState<string | null>(getStoredAddress());
  const [isLocked, setIsLocked] = useState(hasStoredWallet() || hasStoredVault());
  const [isLoading, setIsLoading] = useState(false);
  const [selectedNetwork, setSelectedNetwork] = useState('ethereum');
  const [balances, setBalances] = useState<Record<string, string>>({});
  const [accounts, setAccounts] = useState<DerivedAccount[]>([]);
  const [activeAccountId, setActiveAccountIdState] = useState<string | null>(getActiveAccountId());
  const [vaultPassword, setVaultPassword] = useState<string | null>(null);

  const activeAccount =
    accounts.find(a => a.id === activeAccountId) ??
    accounts[0] ??
    null;

  const setWallet = useCallback((w: WalletData | null) => {
    setWalletState(w);
    setAddress(w?.address ?? null);
    if (w) {
      setIsLocked(false);
      updateLastActivity();
    }
  }, []);

  const hydrateFromVault = useCallback((vault: VaultData) => {
    setAccounts(vault.accounts);
    const stored = getActiveAccountId();
    const initial =
      vault.accounts.find(a => a.id === stored) ??
      vault.accounts.find(a => a.chainType === 'evm') ??
      vault.accounts[0];
    if (initial) {
      setActiveAccountIdState(initial.id);
      persistActiveAccountId(initial.id);
      // Mirror EVM active into legacy wallet/address for back-compat
      const evm = vault.accounts.find(a => a.id === initial.id && a.chainType === 'evm')
        ?? vault.accounts.find(a => a.chainType === 'evm');
      if (evm) {
        setWallet({ address: evm.address, privateKey: evm.privateKey, mnemonic: vault.mnemonic });
      }
    }
  }, [setWallet]);

  const unlock = async (password: string): Promise<boolean> => {
    // Try vault first (multi-account); fall back to legacy single wallet
    const vault = await loadVaultLocally(password);
    if (vault) {
      hydrateFromVault(vault);
      setVaultPassword(password);
      setIsLocked(false);
      return true;
    }
    const data = await loadWalletLocally(password);
    if (data) {
      setWallet(data);
      // Migrate legacy single-wallet into a vault on first unlock if mnemonic exists
      if (data.mnemonic) {
        try {
          const evm = await deriveEvmAccount(data.mnemonic, 0);
          const btc = await deriveBtcAccount(data.mnemonic, 0);
          const newVault: VaultData = { mnemonic: data.mnemonic, accounts: [evm, btc] };
          await saveVaultLocally(newVault, password);
          hydrateFromVault(newVault);
          setVaultPassword(password);
        } catch (e) {
          console.warn('Vault migration skipped:', e);
        }
      }
      return true;
    }
    return false;
  };

  const lock = useCallback(() => {
    setWalletState(null);
    setVaultPassword(null);
    setIsLocked(true);
  }, []);

  const switchAccount = useCallback((id: string) => {
    const acc = accounts.find(a => a.id === id);
    if (!acc) return;
    setActiveAccountIdState(id);
    persistActiveAccountId(id);
    if (acc.chainType === 'evm' && wallet) {
      setWallet({ address: acc.address, privateKey: acc.privateKey, mnemonic: wallet.mnemonic });
    } else {
      setAddress(acc.address);
    }
    // Reset balances scoped to active account
    setBalances({});
  }, [accounts, wallet, setWallet]);

  const addAccount = useCallback(async (chainType: 'evm' | 'btc', name: string, password: string) => {
    const vault = await loadVaultLocally(password);
    if (!vault) return null;
    const sameKindCount = vault.accounts.filter(a => a.chainType === chainType).length;
    const fresh = chainType === 'evm'
      ? await deriveEvmAccount(vault.mnemonic, sameKindCount)
      : await deriveBtcAccount(vault.mnemonic, sameKindCount);
    fresh.name = name || fresh.name;
    const updated: VaultData = { ...vault, accounts: [...vault.accounts, fresh] };
    await saveVaultLocally(updated, password);
    setAccounts(updated.accounts);
    return fresh;
  }, []);

  const renameAccount = useCallback(async (id: string, name: string, password: string) => {
    const vault = await loadVaultLocally(password);
    if (!vault) return false;
    const updated: VaultData = {
      ...vault,
      accounts: vault.accounts.map(a => a.id === id ? { ...a, name } : a),
    };
    await saveVaultLocally(updated, password);
    setAccounts(updated.accounts);
    return true;
  }, []);

  // Auto-lock on inactivity
  useEffect(() => {
    if (!wallet) return;
    const interval = setInterval(() => {
      if (isInactive()) lock();
    }, 30000);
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

  // Save active EVM wallet address to profile
  useEffect(() => {
    if (user && address) {
      supabase.from('profiles').update({ wallet_address: address }).eq('user_id', user.id).then(() => {});
    }
  }, [user, address]);

  const refreshBalances = useCallback(async () => {
    if (!activeAccount) return;
    setIsLoading(true);
    try {
      const newBalances: Record<string, string> = {};
      // For BTC active account, we only fetch BTC. For EVM active, we fetch all EVM nets.
      if (activeAccount.chainType === 'btc') {
        try {
          newBalances['bitcoin'] = await getBtcBalance(activeAccount.address);
        } catch {
          newBalances['bitcoin'] = '0';
        }
      } else {
        for (const net of SUPPORTED_NETWORKS) {
          if (getChainKind(net.id) !== 'evm') continue;
          try {
            newBalances[net.id] = await getNativeBalance(net.id, activeAccount.address);
          } catch {
            newBalances[net.id] = '0';
          }
        }
      }
      setBalances(newBalances);
    } finally {
      setIsLoading(false);
    }
  }, [activeAccount]);

  // Fetch balances when active account changes
  useEffect(() => {
    if (!isLocked && activeAccount) refreshBalances();
  }, [isLocked, activeAccount, refreshBalances]);

  // When active account is BTC, force selectedNetwork to bitcoin and vice-versa
  useEffect(() => {
    if (!activeAccount) return;
    if (activeAccount.chainType === 'btc' && selectedNetwork !== 'bitcoin') {
      setSelectedNetwork('bitcoin');
    } else if (activeAccount.chainType === 'evm' && selectedNetwork === 'bitcoin') {
      setSelectedNetwork('ethereum');
    }
  }, [activeAccount, selectedNetwork]);

  return (
    <WalletContext.Provider
      value={{
        wallet, address, isLocked, isLoading, selectedNetwork,
        balances, setWallet, unlock, lock, setSelectedNetwork, refreshBalances,
        accounts, activeAccount, switchAccount, addAccount, renameAccount,
        vaultPassword, setVaultPassword,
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
