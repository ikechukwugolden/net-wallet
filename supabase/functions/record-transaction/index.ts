import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const ALLOWED_TYPES = ['send', 'receive', 'buy', 'swap'];
const ALLOWED_NETWORKS = ['ethereum', 'polygon', 'bsc', 'base', 'arbitrum', 'optimism', 'bitcoin'];
const ALLOWED_STATUSES = ['pending', 'completed', 'failed'];

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const anonClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userError } = await anonClient.auth.getUser();
    if (userError || !userData?.user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const {
      wallet_address, type, amount, token, network,
      tx_hash, to_address, from_address, status, fee_amount,
    } = body ?? {};

    // Validation
    if (typeof wallet_address !== 'string' || wallet_address.length < 4 || wallet_address.length > 128) {
      return new Response(JSON.stringify({ error: 'Invalid wallet_address' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (!ALLOWED_TYPES.includes(type)) {
      return new Response(JSON.stringify({ error: 'Invalid type' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (typeof amount !== 'number' || !isFinite(amount) || amount <= 0 || amount > 1e12) {
      return new Response(JSON.stringify({ error: 'Invalid amount' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (typeof token !== 'string' || token.length === 0 || token.length > 20) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (network && !ALLOWED_NETWORKS.includes(network)) {
      return new Response(JSON.stringify({ error: 'Invalid network' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (status && !ALLOWED_STATUSES.includes(status)) {
      return new Response(JSON.stringify({ error: 'Invalid status' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (fee_amount != null && (typeof fee_amount !== 'number' || fee_amount < 0 || fee_amount > 1e12)) {
      return new Response(JSON.stringify({ error: 'Invalid fee_amount' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    for (const f of [tx_hash, to_address, from_address]) {
      if (f != null && (typeof f !== 'string' || f.length > 256)) {
        return new Response(JSON.stringify({ error: 'Invalid address/hash field' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    const adminClient = createClient(supabaseUrl, serviceKey);
    const { error: insertError } = await adminClient.from('transactions').insert({
      user_id: userData.user.id,
      wallet_address,
      type,
      amount,
      token,
      network: network ?? 'ethereum',
      tx_hash: tx_hash ?? null,
      to_address: to_address ?? null,
      from_address: from_address ?? null,
      status: status ?? 'pending',
      fee_amount: fee_amount ?? 0,
    });

    if (insertError) {
      console.error('[record-transaction] insert error:', insertError.message);
      return new Response(JSON.stringify({ error: 'Failed to record transaction' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[record-transaction] error:', message);
    return new Response(JSON.stringify({ error: 'Request failed' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
