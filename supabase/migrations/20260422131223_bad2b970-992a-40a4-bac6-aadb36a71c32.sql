-- Drop the client-side INSERT policy on earnings table
-- Earnings should only be inserted by service role (edge functions)
DROP POLICY IF EXISTS "Users can insert own earnings" ON public.earnings;