# NetWallet Mobile (Expo)

React Native (Expo) shell that consumes `@netwallet/core` for crypto operations.

> **Note:** This package cannot run inside the Lovable preview. Export the
> repo to GitHub, then run locally:
>
> ```bash
> cd packages/mobile
> npm install
> npx expo start
> ```

## Architecture

- **UI:** React Native + Expo Router (Home / Activity / Wallets / Settings)
- **Crypto:** `@netwallet/core` (HD wallets, AES-256-GCM, Bitcoin + EVM)
- **Secure storage:** `expo-secure-store` (Keychain on iOS, Keystore on Android)
- **Biometrics:** `expo-local-authentication` (Face ID / fingerprint with PIN fallback)
- **QR scanner:** `expo-camera`
- **Backend:** Same Supabase project as web (auth + metadata only — never keys)

## Why no code yet?

The web app is the source of truth today. The mobile package is scaffolded so
you can `expo init` it locally with the dependency list below and import the
shared engine. We deliberately do NOT install Expo here — Expo's CLI must run
in a real terminal and creates platform binaries the Lovable sandbox cannot
host.

## Recommended dependencies

```bash
npx expo install expo-router expo-secure-store expo-local-authentication \
  expo-camera react-native-qrcode-svg react-native-svg \
  @react-native-async-storage/async-storage \
  ethers @scure/bip39 @scure/bip32 bitcoinjs-lib @bitcoinerlab/secp256k1
```

## Storage adapter (Expo SecureStore)

```ts
import * as SecureStore from 'expo-secure-store';
import { createVault } from '@netwallet/core';

export const vault = createVault({
  read:   (k) => SecureStore.getItemAsync(k),
  write:  (k, v) => SecureStore.setItemAsync(k, v),
  remove: (k) => SecureStore.deleteItemAsync(k),
});
```
