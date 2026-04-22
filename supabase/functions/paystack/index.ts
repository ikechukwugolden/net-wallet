import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const PAYSTACK_SECRET = Deno.env.get('PAYSTACK_SECRET_KEY');
  if (!PAYSTACK_SECRET) {
    return new Response(JSON.stringify({ error: 'Paystack not configured' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const { action, ...params } = await req.json();

    if (action === 'initialize') {
      // Initialize a payment
      const { email, amount, currency, metadata, reference } = params;
      if (!email || !amount) throw new Error('Missing email or amount');

      const res = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${PAYSTACK_SECRET}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          amount: Math.round(amount * 100), // Paystack uses kobo
          currency: currency || 'NGN',
          reference,
          metadata: metadata || {},
          callback_url: params.callback_url,
        }),
      });

      const data = await res.json();
      if (!data.status) throw new Error(data.message || 'Paystack initialization failed');

      return new Response(JSON.stringify(data.data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'verify') {
      const { reference } = params;
      if (!reference) throw new Error('Missing reference');

      const res = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
        headers: { 'Authorization': `Bearer ${PAYSTACK_SECRET}` },
      });

      const data = await res.json();
      if (!data.status) throw new Error(data.message || 'Verification failed');

      // Update payment status in database
      const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
      const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
      const supabase = createClient(supabaseUrl, supabaseKey);

      const txData = data.data;
      const newStatus = txData.status === 'success' ? 'success' : 'failed';

      // Prevent double-crediting: check current status
      const { data: existing } = await supabase
        .from('payments')
        .select('status')
        .eq('reference', reference)
        .single();

      if (existing?.status === 'success') {
        return new Response(JSON.stringify({ message: 'Already processed', data: txData }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      await supabase
        .from('payments')
        .update({
          status: newStatus,
          metadata: txData,
        })
        .eq('reference', reference);

      // Record earnings server-side on successful payment
      if (newStatus === 'success' && txData.metadata?.user_id) {
        const feePercentage = 0.005; // 0.5%
        const paymentAmount = (txData.amount || 0) / 100;
        await supabase.from('earnings').insert({
          user_id: txData.metadata.user_id,
          amount: paymentAmount * feePercentage,
          token: txData.metadata.crypto_token || 'ETH',
          source: 'buy_fee',
          tx_hash: reference,
        });
      }

      return new Response(JSON.stringify({ status: newStatus, data: txData }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    throw new Error(`Unknown action: ${action}`);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Paystack error:', message);
    return new Response(JSON.stringify({ error: message }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
