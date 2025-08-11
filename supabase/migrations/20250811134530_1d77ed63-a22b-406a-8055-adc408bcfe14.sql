-- Add M-Pesa reference code column to orders
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS mpesa_ref_code text;

-- Optional index to speed up lookups for M-Pesa payments
CREATE INDEX IF NOT EXISTS idx_orders_mpesa_ref_code
ON public.orders (mpesa_ref_code)
WHERE payment_method = 'mpesa';