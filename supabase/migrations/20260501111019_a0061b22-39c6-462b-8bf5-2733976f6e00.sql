-- 1. transactions: remove user INSERT policy; only service role (edge function) writes now.
DROP POLICY IF EXISTS "Users can insert own transactions" ON public.transactions;

-- 2. p2p_trades: remove permissive client-side UPDATE policies.
-- Status transitions are now enforced by the p2p-trade-action edge function (service role).
DROP POLICY IF EXISTS "Buyer can confirm payment or dispute" ON public.p2p_trades;
DROP POLICY IF EXISTS "Seller can release or dispute" ON public.p2p_trades;