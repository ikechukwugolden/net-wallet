# NetWallet Desktop (Electron)

Electron wrapper that loads the NetWallet web build and adds desktop-only
features (system tray, OS-level secure storage, menu bar).

> **Note:** Cannot run inside the Lovable preview. Build with:
>
> ```bash
> # from repo root
> npm run build              # build the Vite web app to /dist
> cd packages/desktop
> npm install
> npm start                  # runs Electron against the production build
> ```

## Files

- `electron/main.cjs` — main process (creates BrowserWindow, app lock on launch)
- `electron/preload.cjs` — exposes `safeStorage` to the renderer for encrypted
  vault sealing (in addition to AES-256-GCM at rest)

## Packaging

Use `@electron/packager` (electron-builder fails in many sandboxes):

```bash
cd packages/desktop
npx @electron/packager .. NetWallet \
  --platform=darwin,win32,linux --arch=x64 \
  --out=../../electron-release --overwrite
```

## Security posture

- `contextIsolation: true`, `nodeIntegration: false`
- `webSecurity: true`
- App lock screen enforced on every launch (vault stays encrypted on disk)
- Auto-lock after 5 minutes of inactivity
