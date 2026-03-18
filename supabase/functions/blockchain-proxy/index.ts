import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

function getRpcUrl(network: string): string {
  const apiKey = Deno.env.get('ALCHEMY_API_KEY');
  if (!apiKey) throw new Error('ALCHEMY_API_KEY not configured');

  const urls: Record<string, string> = {
    ethereum: `https://eth-mainnet.g.alchemy.com/v2/${apiKey}`,
    sepolia: `https://eth-sepolia.g.alchemy.com/v2/${apiKey}`,
    arbitrum: `https://arb-mainnet.g.alchemy.com/v2/${apiKey}`,
    arbitrum_sepolia: `https://arb-sepolia.g.alchemy.com/v2/${apiKey}`,
    optimism: `https://opt-mainnet.g.alchemy.com/v2/${apiKey}`,
    zksync_sepolia: `https://zksync-sepolia.g.alchemy.com/v2/${apiKey}`,
    worldchain: `https://worldchain-mainnet.g.alchemy.com/v2/${apiKey}`,
    shape: `https://shape-mainnet.g.alchemy.com/v2/${apiKey}`,
    shape_sepolia: `https://shape-sepolia.g.alchemy.com/v2/${apiKey}`,
    bsc: 'https://bsc-dataseed1.binance.org',
    polygon: 'https://polygon-rpc.com',
  };

  const url = urls[network];
  if (!url) throw new Error(`Unsupported network: ${network}`);
  return url;
}

async function rpcCall(network: string, method: string, params: unknown[]) {
  const url = getRpcUrl(network);
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`RPC returned non-JSON response for ${network}: ${text.slice(0, 100)}`);
  }
  
  if (data.error) throw new Error(data.error.message || JSON.stringify(data.error));
  return data.result;
}

const BALANCE_OF_SELECTOR = '0x70a08231';

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, network, address, tokenAddress, signedTx, to, data, from } = await req.json();

    if (!action) throw new Error('Missing action parameter');
    if (!network) throw new Error('Missing network parameter');

    let result: unknown;

    switch (action) {
      case 'getBalance': {
        if (!address) throw new Error('Missing address parameter');
        const balance = await rpcCall(network, 'eth_getBalance', [address, 'latest']);
        result = { balance };
        break;
      }

      case 'getTokenBalance': {
        if (!address || !tokenAddress) throw new Error('Missing address or tokenAddress');
        const paddedAddress = '0x' + address.slice(2).padStart(64, '0');
        const callData = BALANCE_OF_SELECTOR + paddedAddress.slice(2);
        const balance = await rpcCall(network, 'eth_call', [
          { to: tokenAddress, data: callData },
          'latest',
        ]);
        result = { balance };
        break;
      }

      case 'estimateGas': {
        if (!from || !to) throw new Error('Missing from or to address');
        const gas = await rpcCall(network, 'eth_estimateGas', [{ from, to, data: data || '0x' }]);
        const gasPrice = await rpcCall(network, 'eth_gasPrice', []);
        result = { gas, gasPrice };
        break;
      }

      case 'sendTransaction': {
        if (!signedTx) throw new Error('Missing signedTx');
        const txHash = await rpcCall(network, 'eth_sendRawTransaction', [signedTx]);
        result = { txHash };
        break;
      }

      case 'getTransactionCount': {
        if (!address) throw new Error('Missing address');
        const nonce = await rpcCall(network, 'eth_getTransactionCount', [address, 'latest']);
        result = { nonce };
        break;
      }

      case 'getGasPrice': {
        const gasPrice = await rpcCall(network, 'eth_gasPrice', []);
        result = { gasPrice };
        break;
      }

      default:
        throw new Error(`Unknown action: ${action}`);
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Blockchain proxy error:', message);
    return new Response(JSON.stringify({ error: message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
