-- Create menu items table
CREATE TABLE public.menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  available BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create cashiers table for authentication
CREATE TABLE public.cashiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  employee_id TEXT UNIQUE,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create orders table
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  cashier_id UUID REFERENCES public.cashiers(id),
  total_amount DECIMAL(10,2) NOT NULL,
  tax_amount DECIMAL(10,2) DEFAULT 0,
  subtotal DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'completed',
  payment_method TEXT DEFAULT 'cash',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create order items table
CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  menu_item_id UUID REFERENCES public.menu_items(id),
  name TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  quantity INTEGER NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cashiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Create policies for menu items (public read)
CREATE POLICY "Anyone can view menu items" ON public.menu_items
  FOR SELECT USING (available = true);

CREATE POLICY "Authenticated users can manage menu items" ON public.menu_items
  FOR ALL USING (auth.uid() IS NOT NULL);

-- Create policies for cashiers
CREATE POLICY "Cashiers can view their own profile" ON public.cashiers
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Authenticated users can insert cashier profile" ON public.cashiers
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Cashiers can update their own profile" ON public.cashiers
  FOR UPDATE USING (user_id = auth.uid());

-- Create policies for orders
CREATE POLICY "Authenticated users can view all orders" ON public.orders
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can create orders" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Create policies for order items
CREATE POLICY "Authenticated users can view order items" ON public.order_items
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can create order items" ON public.order_items
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Create function to generate order numbers
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT AS $$
DECLARE
  new_number TEXT;
BEGIN
  new_number := 'ORD-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(NEXTVAL('order_sequence')::TEXT, 4, '0');
  RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- Create sequence for order numbers
CREATE SEQUENCE order_sequence START 1;

-- Create trigger to automatically set order number
CREATE OR REPLACE FUNCTION set_order_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_number IS NULL THEN
    NEW.order_number := generate_order_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_order_number_trigger
  BEFORE INSERT ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION set_order_number();

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for timestamp updates
CREATE TRIGGER update_menu_items_updated_at
  BEFORE UPDATE ON public.menu_items
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cashiers_updated_at
  BEFORE UPDATE ON public.cashiers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert menu items from the existing data
INSERT INTO public.menu_items (name, price, category, description) VALUES
-- Hot Beverages
('African Mixed tea', 100.00, 'Hot Beverages', 'Traditional African blend tea'),
('Black Coffee', 100.00, 'Hot Beverages', 'Fresh brewed black coffee'),
('White Coffee', 100.00, 'Hot Beverages', 'Coffee with milk'),
('Drinking Chocolate', 100.00, 'Hot Beverages', 'Rich hot chocolate'),
('Lemon Tea', 100.00, 'Hot Beverages', 'Refreshing lemon tea'),
('Glass of Milk', 100.00, 'Hot Beverages', 'Fresh milk'),
('Porridge / Uji', 100.00, 'Hot Beverages', 'Traditional porridge'),

-- Snacks
('Mandazi', 50.00, 'Snacks', 'Traditional fried bread'),
('Sweet Potatoes', 100.00, 'Snacks', 'Boiled sweet potatoes'),
('Arrow roots', 100.00, 'Snacks', 'Boiled arrow roots'),
('Sausage', 100.00, 'Snacks', 'Grilled sausage'),
('Toast', 50.00, 'Snacks', 'Buttered toast'),
('Matoke', 150.00, 'Snacks', 'Steamed green bananas'),
('Potatoes Wedges', 150.00, 'Snacks', 'Crispy potato wedges'),
('Samosa', 50.00, 'Snacks', 'Fried pastry with filling'),
('Pancakes', 150.00, 'Snacks', 'Fluffy pancakes'),
('Eggs', 100.00, 'Snacks', 'Prepared eggs'),

-- Soft Drinks
('Fresh juices', 150.00, 'Soft Drinks', 'Freshly squeezed fruit juices'),
('Mineral Water', 100.00, 'Soft Drinks', 'Bottled water'),
('Soda', 100.00, 'Soft Drinks', 'Assorted sodas'),
('Delmonte', 350.00, 'Soft Drinks', 'Delmonte fruit juice'),

-- Main Dishes
('Chicken Wet Fry', 1400.00, 'Main Dishes', 'Tender chicken in sauce'),
('Beef Stew', 1000.00, 'Main Dishes', 'Rich beef stew'),
('Dry fry beef', 1000.00, 'Main Dishes', 'Spiced dry beef'),
('Deep Fried kienyeji Chicken', 1400.00, 'Main Dishes', 'Crispy local chicken'),
('Deep Fried Broiler Chicken', 1000.00, 'Main Dishes', 'Crispy broiler chicken'),
('Pan Fried Fish', 400.00, 'Main Dishes', 'Fresh pan fried fish'),
('Full Kienyeji Chicken', 1400.00, 'Main Dishes', 'Whole local chicken'),
('½ Kienyeji Chicken', 700.00, 'Main Dishes', 'Half local chicken'),
('¼ Kienyeji Chicken', 350.00, 'Main Dishes', 'Quarter local chicken'),
('Full broiler Chicken', 1000.00, 'Main Dishes', 'Whole broiler chicken'),
('½ Broiler Chicken', 500.00, 'Main Dishes', 'Half broiler chicken'),
('¼ Broiler Chicken', 250.00, 'Main Dishes', 'Quarter broiler chicken'),

-- Accompaniments
('Steamed rice', 100.00, 'Accompaniments', 'Fluffy steamed rice'),
('Mashed potatoes', 100.00, 'Accompaniments', 'Creamy mashed potatoes'),
('Chapati', 50.00, 'Accompaniments', 'Soft flatbread'),
('Ugali', 150.00, 'Accompaniments', 'Traditional cornmeal staple'),
('Roast Potatoes', 150.00, 'Accompaniments', 'Crispy roasted potatoes'),
('Pilau', 300.00, 'Accompaniments', 'Spiced rice dish'),
('Spaghetti', 350.00, 'Accompaniments', 'Pasta with sauce'),
('Mukimo', 300.00, 'Accompaniments', 'Mixed vegetables and potatoes'),

-- Vegetables
('Spinach', 50.00, 'Vegetables', 'Fresh spinach'),
('Cabbages', 50.00, 'Vegetables', 'Sautéed cabbage'),
('Managu', 150.00, 'Vegetables', 'Traditional leafy vegetables'),
('Sukuma Wiki', 50.00, 'Vegetables', 'Collard greens');