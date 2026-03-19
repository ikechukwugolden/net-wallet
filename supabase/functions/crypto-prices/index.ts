import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const COINGECKO_IDS: Record<string, string> = {
  ETH: 'ethereum',
  BTC: 'bitcoin',
  USDT: 'tether',
  USDC: 'usd-coin',
  BNB: 'binancecoin',
  MATIC: 'matic-network',
  ARB: 'arbitrum',
  OP: 'optimism',
  SOL: 'solana',
  DAI: 'dai',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { tokens, currency } = await req.json();
    const ids = (tokens || ['ETH', 'BTC', 'USDT', 'BNB'])
      .map((t: string) => COINGECKO_IDS[t.toUpperCase()])
      .filter(Boolean)
      .join(',');

    const vs = currency || 'usd';

    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=${vs},ngn&include_24hr_change=true`
    );

    if (!res.ok) throw new Error(`CoinGecko API error: ${res.status}`);

    const data = await res.json();

    // Map back to symbols
    const prices: Record<string, { usd: number; ngn: number; change24h: number }> = {};
    for (const [symbol, geckoId] of Object.entries(COINGECKO_IDS)) {
      if (data[geckoId]) {
        prices[symbol] = {
          usd: data[geckoId].usd || 0,
          ngn: data[geckoId].ngn || 0,
          change24h: data[geckoId].usd_24h_change || 0,
        };
      }
    }

    return new Response(JSON.stringify(prices), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Crypto prices error:', message);
    return new Response(JSON.stringify({ error: message }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
