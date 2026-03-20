
-- P2P Offers table
CREATE TABLE public.p2p_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  type text NOT NULL CHECK (type IN ('buy', 'sell')),
  crypto text NOT NULL DEFAULT 'USDT',
  fiat_currency text NOT NULL DEFAULT 'NGN',
  price_per_unit numeric NOT NULL,
  min_amount numeric NOT NULL DEFAULT 5000,
  max_amount numeric NOT NULL DEFAULT 500000,
  available_qty numeric NOT NULL,
  payment_methods text[] NOT NULL DEFAULT '{"bank_transfer"}',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.p2p_offers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active offers" ON public.p2p_offers FOR SELECT TO authenticated USING (status = 'active' OR user_id = auth.uid());
CREATE POLICY "Users can create offers" ON public.p2p_offers FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own offers" ON public.p2p_offers FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- P2P Trades table with escrow
CREATE TABLE public.p2p_trades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id uuid REFERENCES public.p2p_offers(id) NOT NULL,
  buyer_id uuid NOT NULL,
  seller_id uuid NOT NULL,
  crypto text NOT NULL,
  crypto_amount numeric NOT NULL,
  fiat_amount numeric NOT NULL,
  fiat_currency text NOT NULL DEFAULT 'NGN',
  price_per_unit numeric NOT NULL,
  fee_amount numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'released', 'disputed', 'cancelled', 'expired')),
  payment_method text NOT NULL DEFAULT 'bank_transfer',
  buyer_confirmed_at timestamptz,
  seller_confirmed_at timestamptz,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '30 minutes'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.p2p_trades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Trade participants can view" ON public.p2p_trades FOR SELECT TO authenticated USING (auth.uid() = buyer_id OR auth.uid() = seller_id);
CREATE POLICY "Buyers can create trades" ON public.p2p_trades FOR INSERT TO authenticated WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "Participants can update trades" ON public.p2p_trades FOR UPDATE TO authenticated USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- Triggers for updated_at
CREATE TRIGGER update_p2p_offers_updated_at BEFORE UPDATE ON public.p2p_offers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_p2p_trades_updated_at BEFORE UPDATE ON public.p2p_trades FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable realtime for trades
ALTER PUBLICATION supabase_realtime ADD TABLE public.p2p_trades;
