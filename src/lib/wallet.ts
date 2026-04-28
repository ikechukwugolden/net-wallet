import { ethers } from 'ethers';

// ===== WALLET GENERATION =====

export interface WalletData {
  address: string;
  privateKey: string;
  mnemonic: string;
}

export function generateWallet(): WalletData {
  const wallet = ethers.Wallet.createRandom();
  return {
    address: wallet.address,
    privateKey: wallet.privateKey,
    mnemonic: wallet.mnemonic!.phrase,
  };
}

export function importWalletFromMnemonic(mnemonic: string): WalletData {
  const wallet = ethers.Wallet.fromPhrase(mnemonic.trim());
  return {
    address: wallet.address,
    privateKey: wallet.privateKey,
    mnemonic: wallet.mnemonic!.phrase,
  };
}

export function importWalletFromPrivateKey(privateKey: string): Omit<WalletData, 'mnemonic'> {
  const wallet = new ethers.Wallet(privateKey.trim());
  return {
    address: wallet.address,
    privateKey: wallet.privateKey,
  };
}

// ===== ADDRESS VALIDATION =====

export function isValidAddress(address: string): boolean {
  return ethers.isAddress(address);
}

// ===== ENCRYPTION (AES-GCM via Web Crypto API) =====

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const encoded = enc.encode(password);
  const keyMaterial = await crypto.subtle.importKey('raw', encoded.buffer as ArrayBuffer, 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt.buffer as ArrayBuffer, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptData(data: string, password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const enc = new TextEncoder();
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(data));
  const combined = new Uint8Array(salt.length + iv.length + new Uint8Array(encrypted).length);
  combined.set(salt, 0);
  combined.set(iv, salt.length);
  combined.set(new Uint8Array(encrypted), salt.length + iv.length);
  return btoa(String.fromCharCode(...combined));
}

export async function decryptData(encryptedBase64: string, password: string): Promise<string> {
  const combined = Uint8Array.from(atob(encryptedBase64), c => c.charCodeAt(0));
  const salt = combined.slice(0, 16);
  const iv = combined.slice(16, 28);
  const ciphertext = combined.slice(28);
  const key = await deriveKey(password, salt);
  const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
  return new TextDecoder().decode(decrypted);
}

// ===== LOCAL STORAGE (encrypted) =====

const WALLET_STORAGE_KEY = 'nexwallet_encrypted_wallet';
const WALLET_ADDRESS_KEY = 'nexwallet_address';
const LAST_ACTIVITY_KEY = 'nexwallet_last_activity';
const VAULT_STORAGE_KEY = 'nexwallet_encrypted_vault'; // multi-account HD vault
const ACTIVE_ACCOUNT_KEY = 'nexwallet_active_account';

export async function saveWalletLocally(walletData: WalletData, password: string): Promise<void> {
  const encrypted = await encryptData(JSON.stringify(walletData), password);
  localStorage.setItem(WALLET_STORAGE_KEY, encrypted);
  localStorage.setItem(WALLET_ADDRESS_KEY, walletData.address);
}

export async function loadWalletLocally(password: string): Promise<WalletData | null> {
  const encrypted = localStorage.getItem(WALLET_STORAGE_KEY);
  if (!encrypted) return null;
  try {
    const decrypted = await decryptData(encrypted, password);
    return JSON.parse(decrypted);
  } catch {
    return null;
  }
}

export function getStoredAddress(): string | null {
  return localStorage.getItem(WALLET_ADDRESS_KEY);
}

export function hasStoredWallet(): boolean {
  return !!localStorage.getItem(WALLET_STORAGE_KEY);
}

export function clearWalletStorage(): void {
  localStorage.removeItem(WALLET_STORAGE_KEY);
  localStorage.removeItem(WALLET_ADDRESS_KEY);
  localStorage.removeItem(LAST_ACTIVITY_KEY);
  localStorage.removeItem(VAULT_STORAGE_KEY);
  localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
}

// ===== HD VAULT (multi-account) =====
// Stored encrypted as JSON: { mnemonic, accounts: DerivedAccount[] }

export interface VaultData {
  mnemonic: string;
  accounts: import('./hd').DerivedAccount[];
}

export async function saveVaultLocally(vault: VaultData, password: string): Promise<void> {
  const encrypted = await encryptData(JSON.stringify(vault), password);
  localStorage.setItem(VAULT_STORAGE_KEY, encrypted);
  // Mirror current first EVM account into legacy keys for back-compat with single-wallet flows
  const evm = vault.accounts.find(a => a.chainType === 'evm');
  if (evm) {
    const legacy: WalletData = { address: evm.address, privateKey: evm.privateKey, mnemonic: vault.mnemonic };
    const encLegacy = await encryptData(JSON.stringify(legacy), password);
    localStorage.setItem(WALLET_STORAGE_KEY, encLegacy);
    localStorage.setItem(WALLET_ADDRESS_KEY, evm.address);
  }
}

export async function loadVaultLocally(password: string): Promise<VaultData | null> {
  const encrypted = localStorage.getItem(VAULT_STORAGE_KEY);
  if (!encrypted) return null;
  try {
    const decrypted = await decryptData(encrypted, password);
    return JSON.parse(decrypted);
  } catch {
    return null;
  }
}

export function hasStoredVault(): boolean {
  return !!localStorage.getItem(VAULT_STORAGE_KEY);
}

export function getActiveAccountId(): string | null {
  return localStorage.getItem(ACTIVE_ACCOUNT_KEY);
}

export function setActiveAccountId(id: string): void {
  localStorage.setItem(ACTIVE_ACCOUNT_KEY, id);
}

// ===== INACTIVITY =====

export function updateLastActivity(): void {
  localStorage.setItem(LAST_ACTIVITY_KEY, Date.now().toString());
}

export function isInactive(timeoutMs: number = 5 * 60 * 1000): boolean {
  const last = localStorage.getItem(LAST_ACTIVITY_KEY);
  if (!last) return true;
  return Date.now() - parseInt(last) > timeoutMs;
}

// ===== TRANSACTION SIGNING =====

export function signTransaction(privateKey: string, tx: ethers.TransactionRequest): Promise<string> {
  const wallet = new ethers.Wallet(privateKey);
  return wallet.signTransaction(tx);
}

// ===== FEE CONSTANTS =====
export const FEE_PERCENTAGE = 0.005; // 0.5%
// Owner wallet for fee collection. Must be a valid Ethereum address (0x + 40 hex chars).
// Set VITE_OWNER_WALLET in environment to override; falls back to a burn-safe zero address
// to prevent accidental sends to an invalid placeholder.
const ENV_OWNER = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_OWNER_WALLET;
const ETH_ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;
export const OWNER_WALLET: string =
  ENV_OWNER && ETH_ADDRESS_RE.test(ENV_OWNER)
    ? ENV_OWNER
    : '0x0000000000000000000000000000000000000000';

if (OWNER_WALLET === '0x0000000000000000000000000000000000000000') {
  // eslint-disable-next-line no-console
  console.warn('[wallet] OWNER_WALLET is not configured. Set VITE_OWNER_WALLET to a valid Ethereum address before collecting fees.');
}
