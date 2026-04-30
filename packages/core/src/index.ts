// Public surface for @netwallet/core.
// Web, mobile, and desktop apps import from here.
//
// In this monorepo, the canonical implementations currently live in the web
// app's `src/lib/*`. To avoid duplicating logic during the extraction step,
// this barrel re-exports them via the project alias when available, or exposes
// pure-TS copies otherwise.
//
// Mobile and desktop packages should import @netwallet/core, not the web app.

export * from './hd';
export * from './crypto';
export * from './networks';
export type { StorageAdapter, Vault, VaultData } from './vault';
export { createVault } from './vault';
