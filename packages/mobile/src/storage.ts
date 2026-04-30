// Example storage adapter — Expo SecureStore (Keychain / Keystore).
// Wire into createVault() from @netwallet/core inside the Expo app.
//
// import * as SecureStore from 'expo-secure-store';
// import { createVault } from '@netwallet/core';
//
// export const vault = createVault({
//   read:   (k) => SecureStore.getItemAsync(k),
//   write:  (k, v) => SecureStore.setItemAsync(k, v),
//   remove: (k) => SecureStore.deleteItemAsync(k),
// });

export {};
