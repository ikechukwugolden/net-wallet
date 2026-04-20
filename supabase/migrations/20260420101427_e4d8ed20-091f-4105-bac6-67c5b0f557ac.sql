
-- 1. Fix earnings: restrict SELECT to owner only
DROP POLICY IF EXISTS "Authenticated users can view earnings" ON public.earnings;
CREATE POLICY "Users can view own earnings"
  ON public.earnings
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 2. Fix transactions: scope policies to authenticated role explicitly
DROP POLICY IF EXISTS "Users can view own transactions" ON public.transactions;
DROP POLICY IF EXISTS "Users can insert own transactions" ON public.transactions;
DROP POLICY IF EXISTS "Users can update own transactions" ON public.transactions;

CREATE POLICY "Users can view own transactions"
  ON public.transactions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transactions"
  ON public.transactions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own transactions"
  ON public.transactions
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- 3. Fix profiles: scope to authenticated as well (defense in depth)
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

CREATE POLICY "Users can view own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- 4. Fix p2p_trades: split UPDATE policy so buyers and sellers have role-specific allowed transitions
DROP POLICY IF EXISTS "Participants can update trades" ON public.p2p_trades;

-- Buyer can mark trade as 'paid' or 'disputed' only
CREATE POLICY "Buyer can confirm payment or dispute"
  ON public.p2p_trades
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = buyer_id)
  WITH CHECK (
    auth.uid() = buyer_id
    AND status IN ('paid', 'disputed')
  );

-- Seller can mark trade as 'released', 'cancelled', or 'disputed' only
CREATE POLICY "Seller can release or dispute"
  ON public.p2p_trades
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = seller_id)
  WITH CHECK (
    auth.uid() = seller_id
    AND status IN ('released', 'cancelled', 'disputed')
  );
