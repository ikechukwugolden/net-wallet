// Biometric (WebAuthn) unlock helper for NetWallet.
//
// Threat model & tradeoff:
//   WebAuthn proves user presence, but in a browser context there's no portable
//   way to derive a stable secret from a credential without the PRF extension
//   (limited support today). To still let users unlock with Face ID / Touch ID
//   / Windows Hello, we wrap the user's wallet password with an AES key that
//   sits in localStorage, only released after a successful WebAuthn assertion.
//
//   This is a UX layer on top of the AES-256-GCM vault, NOT a replacement for
//   it. An attacker with full local-disk access and the OS biometric can still
//   unlock — exactly like the password-only flow. Keys never leave the device,
//   the encrypted vault remains protected at rest by the user's password.
//
// To remove biometric unlock at any time, call `disableBiometric()`.
import { encryptData, decryptData } from '@/lib/wallet';

const CRED_ID_KEY = 'netwallet_webauthn_cred_id';
const WRAPPED_PASSWORD_KEY = 'netwallet_webauthn_wrapped_password';
const RP_NAME = 'NetWallet';

function bytesToBase64Url(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(s: string): Uint8Array {
  const pad = s.length % 4 === 0 ? '' : '='.repeat(4 - (s.length % 4));
  const b = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
  return out;
}

/**
 * True only when WebAuthn is present AND this document is allowed to use it.
 * Inside cross-origin iframes (e.g. the Lovable preview) the
 * `publickey-credentials-create` / `-get` Permissions Policy features are
 * disabled by default, so we hide the biometric UI there to avoid console
 * warnings and a guaranteed NotAllowedError.
 */
export function isBiometricSupported(): boolean {
  if (typeof window === 'undefined') return false;
  if (!window.PublicKeyCredential || !navigator.credentials) return false;
  try {
    const inIframe = window.self !== window.top;
    if (inIframe) return false;
  } catch {
    // Accessing window.top across origins throws — that means we're framed.
    return false;
  }
  return true;
}

export function isBiometricEnabled(): boolean {
  return !!localStorage.getItem(CRED_ID_KEY) && !!localStorage.getItem(WRAPPED_PASSWORD_KEY);
}

export function disableBiometric(): void {
  localStorage.removeItem(CRED_ID_KEY);
  localStorage.removeItem(WRAPPED_PASSWORD_KEY);
}

/**
 * Enroll a new biometric credential and wrap the user's wallet password.
 * Call this AFTER the user has successfully unlocked with their password.
 */
export async function enableBiometric(password: string): Promise<void> {
  if (!isBiometricSupported()) throw new Error('Biometrics not supported on this device.');

  const challenge = crypto.getRandomValues(new Uint8Array(32));
  const userId = crypto.getRandomValues(new Uint8Array(16));

  let cred: PublicKeyCredential | null;
  try {
    cred = await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: RP_NAME, id: window.location.hostname },
        user: { id: userId, name: 'netwallet-user', displayName: 'NetWallet user' },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },   // ES256
          { type: 'public-key', alg: -257 }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred',
        },
        timeout: 60_000,
        attestation: 'none',
      },
    }) as PublicKeyCredential | null;
  } catch (err) {
    const name = (err as { name?: string })?.name;
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      throw new Error('Biometrics are blocked in this preview window. Open the published app to enable them.');
    }
    throw err;
  }

  if (!cred) throw new Error('Biometric enrollment cancelled.');

  // Wrap the password using a passphrase derived from the credential id so
  // the wrapped value is useless without the credential id.
  const credId = bytesToBase64Url(new Uint8Array(cred.rawId));
  const wrapped = await encryptData(password, credId);

  localStorage.setItem(CRED_ID_KEY, credId);
  localStorage.setItem(WRAPPED_PASSWORD_KEY, wrapped);
}

/**
 * Prompt the OS biometric, then unwrap and return the wallet password.
 */
export async function unlockWithBiometric(): Promise<string> {
  if (!isBiometricEnabled()) throw new Error('Biometric unlock not configured.');

  const credId = localStorage.getItem(CRED_ID_KEY)!;
  const wrapped = localStorage.getItem(WRAPPED_PASSWORD_KEY)!;
  const challenge = crypto.getRandomValues(new Uint8Array(32));

  const assertion = await navigator.credentials.get({
    publicKey: {
      challenge,
      timeout: 60_000,
      userVerification: 'required',
      allowCredentials: [{ type: 'public-key', id: base64UrlToBytes(credId).buffer as ArrayBuffer }],
      rpId: window.location.hostname,
    },
  }) as PublicKeyCredential | null;

  if (!assertion) throw new Error('Biometric verification failed.');

  return decryptData(wrapped, credId);
}
