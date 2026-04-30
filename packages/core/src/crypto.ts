// AES-256-GCM via WebCrypto + PBKDF2 key derivation.
// Implementation lives in src/lib/wallet.ts (web). Re-exported for clarity.
export {
  encryptData,
  decryptData,
  isValidAddress,
  generateWallet,
  importWalletFromMnemonic,
  importWalletFromPrivateKey,
  signTransaction,
  FEE_PERCENTAGE,
  OWNER_WALLET,
} from '../../../src/lib/wallet';
export type { WalletData } from '../../../src/lib/wallet';
