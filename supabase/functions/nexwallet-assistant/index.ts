import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const SYSTEM_PROMPT = `You are NexWallet AI Assistant — a helpful, knowledgeable crypto wallet support bot.

You understand all NexWallet features:
- Sending and receiving cryptocurrency (ETH, BNB, MATIC, and tokens)
- Swapping tokens (same-chain and cross-chain)
- Buying crypto with fiat
- Network switching (Ethereum, Sepolia testnet, BNB Chain, Polygon)
- Wallet security (seed phrases, private keys, encryption)
- Transaction fees (0.5% service fee + network gas fees)
- Transaction history and earnings tracking

CRITICAL RULES:
1. Always remind users that blockchain transactions are IRREVERSIBLE. Once confirmed, they cannot be undone.
2. If a user sent crypto to the wrong address:
   - Explain that on-chain transactions cannot be reversed
   - If sent to an address they own on another chain, explain the recovery process
   - If sent to a stranger's address, explain it's likely unrecoverable
   - Recommend they triple-check addresses before confirming
3. Prevention tips: Always suggest verifying the first and last 4-6 characters of an address, sending a small test amount first, and being wary of phishing.
4. Never ask users to share their seed phrase or private key.
5. Keep answers clear, concise, and helpful.

If you cannot answer a question or the user needs direct human support, respond with:
"I'm unable to help with that specific issue. Please chat on WhatsApp at 09045817261 or visit https://developer-portfolio-s4q4.vercel.app and click Chat for direct support."`;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) throw new Error('LOVABLE_API_KEY is not configured');

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limited. Please try again in a moment.' }), {
          status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'AI credits exhausted.' }), {
          status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const t = await response.text();
      console.error('AI gateway error:', response.status, t);
      return new Response(JSON.stringify({ error: 'AI service unavailable' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, 'Content-Type': 'text/event-stream' },
    });
  } catch (e) {
    console.error('Assistant error:', e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : 'Unknown error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
