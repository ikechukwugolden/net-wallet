// Preload — exposes a tiny, audited bridge to the renderer.
// safeStorage seals the AES-encrypted vault with an OS-level key
// (Keychain / DPAPI / libsecret) for defense-in-depth.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('netwallet', {
  platform: process.platform,
  // Future: ipcRenderer.invoke('safeStorage:encrypt', plaintext) etc.
});
