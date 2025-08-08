-- Fix RLS error on daily_sales caused by a RESTRICTIVE admin policy
-- Make admin policy PERMISSIVE so non-admin INSERT/UPDATE policies can allow cashier writes

-- Ensure RLS is enabled (idempotent)
ALTER TABLE public.daily_sales ENABLE ROW LEVEL SECURITY;

-- Recreate admin policy as PERMISSIVE (previously restrictive)
DROP POLICY IF EXISTS "Admins can manage daily sales" ON public.daily_sales;
CREATE POLICY "Admins can manage daily sales"
ON public.daily_sales
AS PERMISSIVE
FOR ALL
USING (get_user_role(auth.uid()) = 'admin'::user_role)
WITH CHECK (get_user_role(auth.uid()) = 'admin'::user_role);

-- Ensure the permissive authenticated policies exist (idempotent)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'daily_sales' AND policyname = 'Authenticated users can insert daily sales'
  ) THEN
    EXECUTE 'CREATE POLICY "Authenticated users can insert daily sales" ON public.daily_sales FOR INSERT WITH CHECK (auth.uid() IS NOT NULL)';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'daily_sales' AND policyname = 'Authenticated users can update daily sales'
  ) THEN
    EXECUTE 'CREATE POLICY "Authenticated users can update daily sales" ON public.daily_sales FOR UPDATE USING (auth.uid() IS NOT NULL)';
  END IF;
END
$$;