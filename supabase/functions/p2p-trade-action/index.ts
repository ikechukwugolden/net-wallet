import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

// Allowed actions and their valid prior statuses + role checks.
type Action = 'confirm_payment' | 'release' | 'dispute' | 'cancel';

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
    const uid = userData.user.id;

    const body = await req.json();
    const trade_id: string = body?.trade_id;
    const action: Action = body?.action;

    if (typeof trade_id !== 'string' || trade_id.length < 8 || trade_id.length > 64) {
      return new Response(JSON.stringify({ error: 'Invalid trade_id' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (!['confirm_payment', 'release', 'dispute', 'cancel'].includes(action)) {
      return new Response(JSON.stringify({ error: 'Invalid action' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const admin = createClient(supabaseUrl, serviceKey);
    const { data: trade, error: fetchErr } = await admin
      .from('p2p_trades')
      .select('*')
      .eq('id', trade_id)
      .maybeSingle();

    if (fetchErr || !trade) {
      return new Response(JSON.stringify({ error: 'Trade not found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const isBuyer = trade.buyer_id === uid;
    const isSeller = trade.seller_id === uid;
    if (!isBuyer && !isSeller) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let update: Record<string, unknown> | null = null;

    if (action === 'confirm_payment') {
      // Only the buyer, only when trade is pending and not expired.
      if (!isBuyer) {
        return new Response(JSON.stringify({ error: 'Only buyer can confirm payment' }), {
          status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (trade.status !== 'pending') {
        return new Response(JSON.stringify({ error: `Cannot confirm from status '${trade.status}'` }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (new Date(trade.expires_at).getTime() < Date.now()) {
        return new Response(JSON.stringify({ error: 'Trade has expired' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      update = { status: 'paid', buyer_confirmed_at: new Date().toISOString() };
    } else if (action === 'release') {
      // Only the seller, only after buyer has marked paid.
      if (!isSeller) {
        return new Response(JSON.stringify({ error: 'Only seller can release' }), {
          status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (trade.status !== 'paid') {
        return new Response(JSON.stringify({ error: `Cannot release from status '${trade.status}'` }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      update = { status: 'released', seller_confirmed_at: new Date().toISOString() };
    } else if (action === 'dispute') {
      // Either party, only from pending or paid.
      if (!['pending', 'paid'].includes(trade.status)) {
        return new Response(JSON.stringify({ error: `Cannot dispute from status '${trade.status}'` }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      update = { status: 'disputed' };
    } else if (action === 'cancel') {
      // Only the seller, only while pending.
      if (!isSeller) {
        return new Response(JSON.stringify({ error: 'Only seller can cancel' }), {
          status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (trade.status !== 'pending') {
        return new Response(JSON.stringify({ error: `Cannot cancel from status '${trade.status}'` }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      update = { status: 'cancelled' };
    }

    if (!update) {
      return new Response(JSON.stringify({ error: 'No update' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { error: updateErr } = await admin
      .from('p2p_trades')
      .update(update)
      .eq('id', trade_id)
      .eq('status', trade.status); // optimistic concurrency

    if (updateErr) {
      console.error('[p2p-trade-action] update error:', updateErr.message);
      return new Response(JSON.stringify({ error: 'Failed to update trade' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true, status: update.status }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('[p2p-trade-action] error:', message);
    return new Response(JSON.stringify({ error: 'Request failed' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
