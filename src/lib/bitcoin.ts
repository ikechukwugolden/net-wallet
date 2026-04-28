// Bitcoin helpers via mempool.space public API (no API key required).
// Used for balance lookups, UTXO fetching, fee estimation, and broadcast.
import * as bitcoin from 'bitcoinjs-lib';
import * as ecc from '@bitcoinerlab/secp256k1';
import { ECPairFactory } from 'ecpair';

let ECPair: ReturnType<typeof ECPairFactory> | null = null;
async function getECPair() {
  if (ECPair) return ECPair;
  // ecpair is ESM-only; lazy import to avoid bundling cost on EVM-only flows
  const mod = await import('ecpair');
  ECPair = mod.ECPairFactory(ecc);
  return ECPair;
}

const API = 'https://mempool.space/api';

export function isValidBtcAddress(address: string): boolean {
  try {
    bitcoin.address.toOutputScript(address.trim(), bitcoin.networks.bitcoin);
    return true;
  } catch {
    return false;
  }
}

export interface BtcUtxo {
  txid: string;
  vout: number;
  value: number; // sats
  status: { confirmed: boolean };
}

export async function getBtcBalance(address: string): Promise<string> {
  const res = await fetch(`${API}/address/${address}`);
  if (!res.ok) throw new Error('Failed to fetch BTC balance');
  const data = await res.json();
  const sats =
    (data.chain_stats?.funded_txo_sum ?? 0) -
    (data.chain_stats?.spent_txo_sum ?? 0);
  return (sats / 1e8).toFixed(8);
}

export async function getBtcUtxos(address: string): Promise<BtcUtxo[]> {
  const res = await fetch(`${API}/address/${address}/utxo`);
  if (!res.ok) throw new Error('Failed to fetch UTXOs');
  return res.json();
}

export async function getBtcFeeRate(): Promise<number> {
  // sats/vByte — use halfHourFee as a sensible default
  const res = await fetch(`${API}/v1/fees/recommended`);
  if (!res.ok) return 10;
  const fees = await res.json();
  return fees.halfHourFee ?? fees.hourFee ?? 10;
}

export async function broadcastBtcTx(hex: string): Promise<string> {
  const res = await fetch(`${API}/tx`, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: hex,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(text || 'Broadcast failed');
  return text.trim();
}

export interface BtcSendParams {
  wifPrivateKey: string;
  fromAddress: string; // bc1 segwit
  toAddress: string;
  amountBtc: string;   // e.g. "0.00012345"
  feeRate?: number;    // sats/vByte
}

export async function sendBtc({
  wifPrivateKey,
  fromAddress,
  toAddress,
  amountBtc,
  feeRate,
}: BtcSendParams): Promise<string> {
  if (!isValidBtcAddress(toAddress)) throw new Error('Invalid recipient address');

  const network = bitcoin.networks.bitcoin;
  const ECPairLib = await getECPair();
  const keyPair = ECPairLib.fromWIF(wifPrivateKey, network);
  const pubkey = Buffer.from(keyPair.publicKey);

  const sendSats = Math.round(parseFloat(amountBtc) * 1e8);
  if (!Number.isFinite(sendSats) || sendSats <= 0) throw new Error('Invalid amount');

  const utxos = await getBtcUtxos(fromAddress);
  if (utxos.length === 0) throw new Error('No spendable UTXOs');

  const rate = feeRate ?? (await getBtcFeeRate());

  // Coin selection — accumulate until we cover send + estimated fee
  const psbt = new bitcoin.Psbt({ network });
  const p2wpkh = bitcoin.payments.p2wpkh({ pubkey, network });
  if (!p2wpkh.output) throw new Error('Failed to build script');

  let inSum = 0;
  const selected: BtcUtxo[] = [];
  for (const u of utxos.sort((a, b) => b.value - a.value)) {
    selected.push(u);
    inSum += u.value;
    // rough size: 10 + 68*inputs + 31*outputs (2 outputs typical)
    const estVBytes = 10 + 68 * selected.length + 31 * 2;
    const estFee = estVBytes * rate;
    if (inSum >= sendSats + estFee) break;
  }
  const estVBytes = 10 + 68 * selected.length + 31 * 2;
  const fee = Math.ceil(estVBytes * rate);
  if (inSum < sendSats + fee) throw new Error('Insufficient balance to cover amount + fee');

  for (const u of selected) {
    psbt.addInput({
      hash: u.txid,
      index: u.vout,
      witnessUtxo: { script: p2wpkh.output, value: u.value },
    });
  }
  psbt.addOutput({ address: toAddress, value: sendSats });
  const change = inSum - sendSats - fee;
  if (change > 546) {
    // Avoid dust
    psbt.addOutput({ address: fromAddress, value: change });
  }

  const signer = {
    publicKey: pubkey,
    sign: (hash: Buffer) => Buffer.from(keyPair.sign(hash)),
  };
  selected.forEach((_, i) => psbt.signInput(i, signer));
  psbt.finalizeAllInputs();
  const tx = psbt.extractTransaction();
  return broadcastBtcTx(tx.toHex());
}
