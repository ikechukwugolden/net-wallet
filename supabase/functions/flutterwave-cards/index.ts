import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const FLW_BASE = 'https://api.flutterwave.com/v3';

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const FLW_SECRET = Deno.env.get('FLUTTERWAVE_SECRET_KEY');
  if (!FLW_SECRET) {
    return new Response(JSON.stringify({ error: 'Flutterwave not configured' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const authHeaders = {
    'Authorization': `Bearer ${FLW_SECRET}`,
    'Content-Type': 'application/json',
  };

  try {
    const { action, ...params } = await req.json();

    if (action === 'create') {
      const { currency, amount, billing_name, billing_address, billing_city, billing_state, billing_postal_code, billing_country, callback_url } = params;

      const res = await fetch(`${FLW_BASE}/virtual-cards`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          currency: currency || 'USD',
          amount: amount || 5,
          billing_name,
          billing_address: billing_address || '333 Fremong Street',
          billing_city: billing_city || 'San Francisco',
          billing_state: billing_state || 'CA',
          billing_postal_code: billing_postal_code || '94105',
          billing_country: billing_country || 'US',
          callback_url,
        }),
      });

      const data = await res.json();
      if (data.status !== 'success') throw new Error(data.message || 'Card creation failed');

      return new Response(JSON.stringify(data.data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'get') {
      const { card_id } = params;
      if (!card_id) throw new Error('Missing card_id');

      const res = await fetch(`${FLW_BASE}/virtual-cards/${card_id}`, {
        headers: authHeaders,
      });

      const data = await res.json();
      if (data.status !== 'success') throw new Error(data.message || 'Failed to fetch card');

      return new Response(JSON.stringify(data.data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'fund') {
      const { card_id, amount } = params;
      if (!card_id || !amount) throw new Error('Missing card_id or amount');

      const res = await fetch(`${FLW_BASE}/virtual-cards/${card_id}/fund`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ debit_currency: 'USD', amount }),
      });

      const data = await res.json();
      if (data.status !== 'success') throw new Error(data.message || 'Funding failed');

      return new Response(JSON.stringify(data.data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'freeze') {
      const { card_id, status_action } = params;
      if (!card_id) throw new Error('Missing card_id');

      const res = await fetch(`${FLW_BASE}/virtual-cards/${card_id}/status/${status_action || 'block'}`, {
        method: 'PUT',
        headers: authHeaders,
      });

      const data = await res.json();
      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'transactions') {
      const { card_id } = params;
      if (!card_id) throw new Error('Missing card_id');

      const res = await fetch(`${FLW_BASE}/virtual-cards/${card_id}/transactions`, {
        headers: authHeaders,
      });

      const data = await res.json();
      return new Response(JSON.stringify(data.data || []), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    throw new Error(`Unknown action: ${action}`);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Flutterwave cards error:', message);
    return new Response(JSON.stringify({ error: message }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
