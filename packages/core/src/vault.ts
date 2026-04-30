// Storage-adapter abstraction so each platform plugs in its own secure store
// (localStorage on web, SecureStore on mobile, safeStorage on desktop).
import { encryptData, decryptData } from '../../../src/lib/wallet';
import type { DerivedAccount } from '../../../src/lib/hd';

export interface StorageAdapter {
  read(key: string): Promise<string | null>;
  write(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

export interface VaultData {
  mnemonic: string;
  accounts: DerivedAccount[];
}

export interface Vault {
  exists(): Promise<boolean>;
  load(password: string): Promise<VaultData | null>;
  save(data: VaultData, password: string): Promise<void>;
  clear(): Promise<void>;
}

const VAULT_KEY = 'nexwallet_encrypted_vault';

export function createVault(adapter: StorageAdapter): Vault {
  return {
    async exists() {
      return (await adapter.read(VAULT_KEY)) !== null;
    },
    async load(password) {
      const enc = await adapter.read(VAULT_KEY);
      if (!enc) return null;
      try {
        return JSON.parse(await decryptData(enc, password)) as VaultData;
      } catch {
        return null;
      }
    },
    async save(data, password) {
      const enc = await encryptData(JSON.stringify(data), password);
      await adapter.write(VAULT_KEY, enc);
    },
    async clear() {
      await adapter.remove(VAULT_KEY);
    },
  };
}
