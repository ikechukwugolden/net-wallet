import { ethers } from 'ethers';
import { supabase } from '@/integrations/supabase/client';

// All blockchain calls go through the edge function to keep Alchemy key secure

async function callProxy(body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke('blockchain-proxy', { body });
  if (error) throw new Error(error.message || 'Blockchain proxy error');
  if (data?.error) throw new Error(data.error);
  return data;
}

// ===== BALANCE =====

export async function getNativeBalance(network: string, address: string): Promise<string> {
  const { balance } = await callProxy({ action: 'getBalance', network, address });
  return ethers.formatEther(balance);
}

export async function getTokenBalance(
  network: string,
  address: string,
  tokenAddress: string,
  decimals: number
): Promise<string> {
  const { balance } = await callProxy({ action: 'getTokenBalance', network, address, tokenAddress });
  return ethers.formatUnits(balance, decimals);
}

// ===== GAS =====

export async function estimateGas(
  network: string,
  from: string,
  to: string,
  data?: string
): Promise<{ gas: string; gasPrice: string; gasCostEth: string }> {
  const result = await callProxy({ action: 'estimateGas', network, from, to, data });
  const gasBN = BigInt(result.gas);
  const gasPriceBN = BigInt(result.gasPrice);
  const cost = gasBN * gasPriceBN;
  return {
    gas: result.gas,
    gasPrice: result.gasPrice,
    gasCostEth: ethers.formatEther(cost),
  };
}

export async function getGasPrice(network: string): Promise<string> {
  const { gasPrice } = await callProxy({ action: 'getGasPrice', network });
  return gasPrice;
}

// ===== TRANSACTIONS =====

export async function sendSignedTransaction(network: string, signedTx: string): Promise<string> {
  const { txHash } = await callProxy({ action: 'sendTransaction', network, signedTx });
  return txHash;
}

export async function getTransactionCount(network: string, address: string): Promise<number> {
  const { nonce } = await callProxy({ action: 'getTransactionCount', network, address });
  return parseInt(nonce, 16);
}

// ===== FULL SEND FLOW =====

export type GasTier = 'low' | 'medium' | 'high';

// Multiplier applied to the network's base gas price for each tier.
// Low = patient/cheap, Medium = default, High = priority.
export const GAS_TIER_MULTIPLIER: Record<GasTier, number> = {
  low: 0.85,
  medium: 1.0,
  high: 1.4,
};

function applyTier(gasPriceWei: string, tier: GasTier): bigint {
  const base = BigInt(gasPriceWei);
  // Use basis points to keep integer math: e.g. 1.4 -> 14000 / 10000.
  const bps = BigInt(Math.round(GAS_TIER_MULTIPLIER[tier] * 10_000));
  return (base * bps) / 10_000n;
}

export async function estimateGasForTier(
  network: string,
  from: string,
  to: string,
  tier: GasTier,
): Promise<{ gasCostEth: string }> {
  const { gas, gasPrice } = await estimateGas(network, from, to);
  const cost = BigInt(gas) * applyTier(gasPrice, tier);
  return { gasCostEth: ethers.formatEther(cost) };
}

export async function buildAndSignTransaction(
  privateKey: string,
  network: string,
  to: string,
  amountEth: string,
  chainId: number,
  tier: GasTier = 'medium'
): Promise<string> {
  const wallet = new ethers.Wallet(privateKey);
  const nonce = await getTransactionCount(network, wallet.address);
  const baseGasPrice = await getGasPrice(network);
  const gasPrice = applyTier(baseGasPrice, tier);

  const tx: ethers.TransactionLike = {
    to,
    value: ethers.parseEther(amountEth),
    nonce,
    gasLimit: 21000n,
    gasPrice,
    chainId,
  };

  return wallet.signTransaction(tx);
}
