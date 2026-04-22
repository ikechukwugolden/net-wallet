import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

// ===== INPUT VALIDATION =====
const ETH_ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;
const HEX_RE = /^0x[0-9a-fA-F]*$/;
const ALLOWED_NETWORKS = new Set([
  'ethereum', 'sepolia', 'arbitrum', 'arbitrum_sepolia', 'optimism',
  'zksync_sepolia', 'worldchain', 'shape', 'shape_sepolia', 'bsc', 'polygon',
]);
const ALLOWED_ACTIONS = new Set([
  'getBalance', 'getTokenBalance', 'estimateGas', 'sendTransaction',
  'getTransactionCount', 'getGasPrice',
]);

// ===== RATE LIMITING (in-memory, per-instance) =====
const rateLimitWindow = 60_000; // 1 minute
const rateLimitMax = 60; // 60 requests/min/user
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(userId);
  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(userId, { count: 1, resetAt: now + rateLimitWindow });
    return true;
  }
  if (entry.count >= rateLimitMax) return false;
  entry.count++;
  return true;
}

function getRpcUrls(network: string): string[] {
  const apiKey = Deno.env.get('ALCHEMY_API_KEY');
  if (!apiKey) throw new Error('RPC provider not configured');

  const urls: Record<string, string[]> = {
    ethereum: [`https://eth-mainnet.g.alchemy.com/v2/${apiKey}`],
    sepolia: [`https://eth-sepolia.g.alchemy.com/v2/${apiKey}`],
    arbitrum: [`https://arb-mainnet.g.alchemy.com/v2/${apiKey}`],
    arbitrum_sepolia: [`https://arb-sepolia.g.alchemy.com/v2/${apiKey}`],
    optimism: [`https://opt-mainnet.g.alchemy.com/v2/${apiKey}`],
    zksync_sepolia: [`https://zksync-sepolia.g.alchemy.com/v2/${apiKey}`],
    worldchain: [`https://worldchain-mainnet.g.alchemy.com/v2/${apiKey}`],
    shape: [`https://shape-mainnet.g.alchemy.com/v2/${apiKey}`],
    shape_sepolia: [`https://shape-sepolia.g.alchemy.com/v2/${apiKey}`],
    polygon: [
      `https://polygon-mainnet.g.alchemy.com/v2/${apiKey}`,
      'https://rpc.ankr.com/polygon',
      'https://polygon-bor-rpc.publicnode.com',
    ],
    bsc: [
      `https://bnb-mainnet.g.alchemy.com/v2/${apiKey}`,
      'https://bsc-dataseed1.binance.org',
      'https://bsc-dataseed2.binance.org',
    ],
  };

  const list = urls[network];
  if (!list || list.length === 0) throw new Error('Invalid network');
  return list;
}

async function rpcCall(network: string, method: string, params: unknown[]) {
  const urls = getRpcUrls(network);
  let lastError: Error | null = null;

  for (const url of urls) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      });
      const text = await res.text();
      let data;
      try { data = JSON.parse(text); } catch {
        lastError = new Error(`Invalid response from ${new URL(url).host}`);
        continue;
      }
      if (data.error) {
        // Application-level RPC error — don't retry other endpoints
        throw new Error(data.error.message || 'RPC error');
      }
      return data.result;
    } catch (e) {
      lastError = e instanceof Error ? e : new Error(String(e));
      continue;
    }
  }

  throw new Error(`All RPC endpoints failed for ${network}: ${lastError?.message ?? 'unknown'}`);
}

const BALANCE_OF_SELECTOR = '0x70a08231';

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // ===== AUTH CHECK =====
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return jsonError('Unauthorized', 401);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
    if (!supabaseUrl || !anonKey) {
      console.error('[blockchain-proxy] Supabase env not configured');
      return jsonError('Service unavailable', 503);
    }

    const supabaseAuth = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userError } = await supabaseAuth.auth.getUser();
    if (userError || !userData?.user) {
      return jsonError('Unauthorized', 401);
    }

    // ===== RATE LIMIT =====
    if (!checkRateLimit(userData.user.id)) {
      return jsonError('Too many requests', 429);
    }

    // ===== INPUT PARSING & VALIDATION =====
    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return jsonError('Invalid request body', 400);
    }

    const action = typeof body.action === 'string' ? body.action : '';
    const network = typeof body.network === 'string' ? body.network : '';

    if (!ALLOWED_ACTIONS.has(action)) return jsonError('Invalid action', 400);
    if (!ALLOWED_NETWORKS.has(network)) return jsonError('Invalid network', 400);

    const address = typeof body.address === 'string' ? body.address : undefined;
    const tokenAddress = typeof body.tokenAddress === 'string' ? body.tokenAddress : undefined;
    const signedTx = typeof body.signedTx === 'string' ? body.signedTx : undefined;
    const to = typeof body.to === 'string' ? body.to : undefined;
    const from = typeof body.from === 'string' ? body.from : undefined;
    const data = typeof body.data === 'string' ? body.data : undefined;

    if (address !== undefined && !ETH_ADDRESS_RE.test(address)) return jsonError('Invalid address', 400);
    if (tokenAddress !== undefined && !ETH_ADDRESS_RE.test(tokenAddress)) return jsonError('Invalid token address', 400);
    if (to !== undefined && !ETH_ADDRESS_RE.test(to)) return jsonError('Invalid to address', 400);
    if (from !== undefined && !ETH_ADDRESS_RE.test(from)) return jsonError('Invalid from address', 400);
    if (signedTx !== undefined && (!HEX_RE.test(signedTx) || signedTx.length > 8192)) return jsonError('Invalid signed transaction', 400);
    if (data !== undefined && (!HEX_RE.test(data) || data.length > 8192)) return jsonError('Invalid call data', 400);

    let result: unknown;

    switch (action) {
      case 'getBalance': {
        if (!address) return jsonError('Missing address', 400);
        const balance = await rpcCall(network, 'eth_getBalance', [address, 'latest']);
        result = { balance };
        break;
      }
      case 'getTokenBalance': {
        if (!address || !tokenAddress) return jsonError('Missing parameters', 400);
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
        if (!from || !to) return jsonError('Missing parameters', 400);
        const gas = await rpcCall(network, 'eth_estimateGas', [{ from, to, data: data || '0x' }]);
        const gasPrice = await rpcCall(network, 'eth_gasPrice', []);
        result = { gas, gasPrice };
        break;
      }
      case 'sendTransaction': {
        if (!signedTx) return jsonError('Missing signed transaction', 400);
        const txHash = await rpcCall(network, 'eth_sendRawTransaction', [signedTx]);
        result = { txHash };
        break;
      }
      case 'getTransactionCount': {
        if (!address) return jsonError('Missing address', 400);
        const nonce = await rpcCall(network, 'eth_getTransactionCount', [address, 'latest']);
        result = { nonce };
        break;
      }
      case 'getGasPrice': {
        const gasPrice = await rpcCall(network, 'eth_gasPrice', []);
        result = { gasPrice };
        break;
      }
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    // Detailed error remains server-side only.
    console.error('[blockchain-proxy] internal error:', message);
    return jsonError('Request failed. Please try again.', 400);
  }
});
