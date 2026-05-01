// HD wallet derivation — BIP39 / BIP32 / BIP44 (EVM) / BIP84 (BTC native segwit)
// Pure client-side. Mnemonic never leaves the device.
import * as bip39 from '@scure/bip39';
// @ts-expect-error — subpath has no TS export map but file exists at runtime
import { wordlist } from '@scure/bip39/wordlists/english.js';
import { HDKey } from '@scure/bip32';
import { ethers } from 'ethers';
import * as bitcoin from 'bitcoinjs-lib';
import * as ecc from '@bitcoinerlab/secp256k1';

bitcoin.initEccLib(ecc);

export type ChainType = 'evm' | 'btc';

export interface DerivedAccount {
  id: string;            // unique id (uuid-ish)
  name: string;          // user-given label
  chainType: ChainType;
  index: number;         // BIP44 account/address index
  path: string;          // full derivation path
  address: string;       // public address
  privateKey: string;    // hex (EVM) or WIF (BTC)
  publicKey: string;     // hex
}

// ===== Mnemonic =====
export function generateMnemonic(strength: 128 | 256 = 128): string {
  return bip39.generateMnemonic(wordlist, strength);
}

export function isValidMnemonic(mnemonic: string): boolean {
  return bip39.validateMnemonic(mnemonic.trim(), wordlist);
}

async function mnemonicToSeed(mnemonic: string): Promise<Uint8Array> {
  return bip39.mnemonicToSeed(mnemonic.trim());
}

// ===== EVM derivation (BIP44: m/44'/60'/0'/0/index) =====
export async function deriveEvmAccount(mnemonic: string, index: number): Promise<DerivedAccount> {
  const path = `m/44'/60'/0'/0/${index}`;
  // ethers handles BIP39 + BIP32 internally for EVM
  const hdNode = ethers.HDNodeWallet.fromPhrase(mnemonic.trim(), undefined, path);
  return {
    id: cryptoRandomId(),
    name: index === 0 ? 'Main EVM Account' : `EVM Account ${index + 1}`,
    chainType: 'evm',
    index,
    path,
    address: hdNode.address,
    privateKey: hdNode.privateKey,
    publicKey: hdNode.publicKey,
  };
}

// ===== Bitcoin derivation (BIP84: m/84'/0'/0'/0/index — native segwit, bc1...) =====
export async function deriveBtcAccount(mnemonic: string, index: number): Promise<DerivedAccount> {
  const path = `m/84'/0'/0'/0/${index}`;
  const seed = await mnemonicToSeed(mnemonic);
  const root = HDKey.fromMasterSeed(seed);
  const child = root.derive(path);
  if (!child.privateKey || !child.publicKey) throw new Error('Failed to derive BTC key');

  const network = bitcoin.networks.bitcoin;
  const { address } = bitcoin.payments.p2wpkh({
    pubkey: Buffer.from(child.publicKey),
    network,
  });
  if (!address) throw new Error('Failed to derive BTC address');

  // Encode private key as WIF
  const wif = privKeyToWIF(child.privateKey, true, network);

  return {
    id: cryptoRandomId(),
    name: index === 0 ? 'Main Bitcoin Account' : `Bitcoin Account ${index + 1}`,
    chainType: 'btc',
    index,
    path,
    address,
    privateKey: wif,
    publicKey: bytesToHex(child.publicKey),
  };
}

// ===== Helpers =====
function cryptoRandomId(): string {
  const arr = new Uint8Array(8);
  crypto.getRandomValues(arr);
  return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
}

function bytesToHex(b: Uint8Array): string {
  return Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
}

// Minimal WIF encoder (no external dep) — base58check of [version | priv | 0x01? ]
function privKeyToWIF(priv: Uint8Array, compressed: boolean, network: bitcoin.Network): string {
  const version = network.wif;
  const payload = new Uint8Array(1 + 32 + (compressed ? 1 : 0));
  payload[0] = version;
  payload.set(priv, 1);
  if (compressed) payload[33] = 0x01;
  return base58check(payload);
}

function base58check(payload: Uint8Array): string {
  const checksum = doubleSha256(payload).slice(0, 4);
  const full = new Uint8Array(payload.length + 4);
  full.set(payload, 0);
  full.set(checksum, payload.length);
  return base58encode(full);
}

function doubleSha256(b: Uint8Array): Uint8Array {
  // Sync sha256 via bitcoinjs (its crypto module exports hash256)
  return bitcoin.crypto.hash256(Buffer.from(b));
}

const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
function base58encode(buf: Uint8Array): string {
  let n = 0n;
  for (const b of buf) n = (n << 8n) + BigInt(b);
  let out = '';
  while (n > 0n) {
    const r = Number(n % 58n);
    n /= 58n;
    out = B58[r] + out;
  }
  for (const b of buf) {
    if (b === 0) out = '1' + out;
    else break;
  }
  return out;
}
