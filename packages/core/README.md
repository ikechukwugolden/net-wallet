# @netwallet/core

Shared, platform-agnostic crypto wallet engine for NetWallet. Used by:

- **web** (root Vite app)
- **packages/mobile** (Expo / React Native)
- **packages/desktop** (Electron)

## Modules

- `hd` — BIP-39 mnemonic generation, BIP-32/44/84 derivation (EVM + Bitcoin)
- `wallet` — AES-256-GCM encryption, vault storage abstraction, validation
- `bitcoin` — UTXO fetch, PSBT build/sign/broadcast (mempool.space)
- `blockchain` — EVM JSON-RPC helpers (proxied)
- `networks` — Supported chain catalog

## Security model

- Private keys and seed phrases are **generated and stored on-device only**.
- The vault is encrypted with AES-256-GCM derived from the user password via
  PBKDF2 (100k iterations, SHA-256).
- Nothing in this package writes to a remote backend.

## Adapters

Storage is platform-specific. The web app uses `localStorage`; mobile uses
Expo SecureStore; desktop uses Electron's safeStorage. Each platform passes
its own adapter — `@netwallet/core` defines the interface only.

```ts
import { createVault } from '@netwallet/core';

const vault = createVault({
  read:  async (k) => localStorage.getItem(k),
  write: async (k, v) => localStorage.setItem(k, v),
  remove:async (k) => localStorage.removeItem(k),
});
```
