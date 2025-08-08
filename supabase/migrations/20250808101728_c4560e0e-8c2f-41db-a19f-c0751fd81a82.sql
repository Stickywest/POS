-- Ensure supporting sequence exists for order numbers
CREATE SEQUENCE IF NOT EXISTS public.order_sequence;

-- Make set_order_number robust (handles NULL or empty string)
CREATE OR REPLACE FUNCTION public.set_order_number()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
  IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
    NEW.order_number := public.generate_order_number();
  END IF;
  RETURN NEW;
END;
$function$;

-- Recreate trigger to set order numbers on insert
DROP TRIGGER IF EXISTS set_order_number_trigger ON public.orders;
CREATE TRIGGER set_order_number_trigger
BEFORE INSERT ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.set_order_number();

-- Allow authenticated users (including cashiers) to INSERT/UPDATE daily_sales so the orders trigger can upsert without RLS errors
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

-- Ensure trigger exists to update daily_sales after creating an order
DROP TRIGGER IF EXISTS update_daily_sales_trigger ON public.orders;
CREATE TRIGGER update_daily_sales_trigger
AFTER INSERT ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.update_daily_sales();

-- Per your request: delete all rooms so admin can recreate them
-- Remove dependent room bookings first (if any), then rooms
DELETE FROM public.room_bookings;
DELETE FROM public.rooms;
