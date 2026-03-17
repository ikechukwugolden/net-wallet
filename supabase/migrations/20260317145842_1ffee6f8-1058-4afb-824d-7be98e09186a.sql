
-- Fix permissive earnings policies
DROP POLICY "Authenticated users can insert earnings" ON public.earnings;
CREATE POLICY "Users can insert own earnings" ON public.earnings FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
