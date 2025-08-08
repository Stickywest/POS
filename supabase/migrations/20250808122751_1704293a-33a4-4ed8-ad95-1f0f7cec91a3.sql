-- Harden update_daily_sales to bypass RLS inside trigger and ensure conflict target exists

-- Ensure unique index to support ON CONFLICT (sale_date)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes WHERE schemaname = 'public' AND tablename = 'daily_sales' AND indexname = 'daily_sales_sale_date_unique'
  ) THEN
    EXECUTE 'CREATE UNIQUE INDEX daily_sales_sale_date_unique ON public.daily_sales (sale_date)';
  END IF;
END $$;

-- Set function to run with owner privileges and stable search_path
ALTER FUNCTION public.update_daily_sales() SECURITY DEFINER;
ALTER FUNCTION public.update_daily_sales() SET search_path = public;

-- Try to set owner to table owner (usually postgres) so RLS is bypassed
DO $$
BEGIN
  -- Attempt to change ownership; ignore if not permitted
  BEGIN
    ALTER FUNCTION public.update_daily_sales() OWNER TO postgres;
  EXCEPTION WHEN insufficient_privilege THEN
    -- keep current owner
    NULL;
  END;
END $$;

-- Recreate trigger to be safe
DROP TRIGGER IF EXISTS update_daily_sales_trigger ON public.orders;
CREATE TRIGGER update_daily_sales_trigger
AFTER INSERT ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.update_daily_sales();