-- 1. Make transactions immutable for users (server-side service role still works)
DROP POLICY IF EXISTS "Users can update own transactions" ON public.transactions;

-- 2. Make payments immutable for users (status updates happen via edge functions)
DROP POLICY IF EXISTS "Users can update own payments" ON public.payments;

-- 3. Remove p2p_trades from realtime publication to stop unrestricted channel subscriptions
ALTER PUBLICATION supabase_realtime DROP TABLE public.p2p_trades;

-- 4. Lock down SECURITY DEFINER trigger helpers — they should only run from triggers, not be callable from the API
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
