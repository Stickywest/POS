-- Create roles enum
CREATE TYPE public.user_role AS ENUM ('admin', 'cashier');

-- Add role column to cashiers table
ALTER TABLE public.cashiers ADD COLUMN role public.user_role DEFAULT 'cashier';

-- Create admin policies for cashiers table
DROP POLICY IF EXISTS "Cashiers can view their own profile" ON public.cashiers;
DROP POLICY IF EXISTS "Authenticated users can insert cashier profile" ON public.cashiers;
DROP POLICY IF EXISTS "Cashiers can update their own profile" ON public.cashiers;

-- Create security definer function to get user role
CREATE OR REPLACE FUNCTION public.get_user_role(user_uuid uuid)
RETURNS public.user_role AS $$
  SELECT role FROM public.cashiers WHERE user_id = user_uuid;
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- New policies for role-based access
CREATE POLICY "Users can view their own profile" ON public.cashiers
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Admins can view all profiles" ON public.cashiers
  FOR SELECT USING (public.get_user_role(auth.uid()) = 'admin');

CREATE POLICY "Users can insert their own profile" ON public.cashiers
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own profile" ON public.cashiers
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Admins can update all profiles" ON public.cashiers
  FOR UPDATE USING (public.get_user_role(auth.uid()) = 'admin');

-- Update menu items policies for admin management
DROP POLICY IF EXISTS "Authenticated users can manage menu items" ON public.menu_items;

CREATE POLICY "Admins can manage menu items" ON public.menu_items
  FOR ALL USING (public.get_user_role(auth.uid()) = 'admin');

-- Create admin dashboard tables
CREATE TABLE public.daily_sales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_date DATE NOT NULL DEFAULT CURRENT_DATE,
  total_orders INTEGER DEFAULT 0,
  total_revenue DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(sale_date)
);

-- Enable RLS on daily_sales
ALTER TABLE public.daily_sales ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage daily sales" ON public.daily_sales
  FOR ALL USING (public.get_user_role(auth.uid()) = 'admin');

-- Create function to update daily sales
CREATE OR REPLACE FUNCTION update_daily_sales()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.daily_sales (sale_date, total_orders, total_revenue)
  VALUES (
    CURRENT_DATE,
    1,
    NEW.total_amount
  )
  ON CONFLICT (sale_date)
  DO UPDATE SET
    total_orders = daily_sales.total_orders + 1,
    total_revenue = daily_sales.total_revenue + NEW.total_amount,
    updated_at = now();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update daily sales when order is created
CREATE TRIGGER update_daily_sales_trigger
  AFTER INSERT ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION update_daily_sales();