-- Create room types enum
CREATE TYPE public.room_type AS ENUM ('single', 'twin', 'triple', 'executive');

-- Create room status enum
CREATE TYPE public.room_status AS ENUM ('available', 'occupied', 'maintenance', 'reserved');

-- Create facility type enum
CREATE TYPE public.facility_type AS ENUM ('swimming_pool', 'conference_room', 'gym', 'spa');

-- Create booking status enum
CREATE TYPE public.booking_status AS ENUM ('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled');

-- Create rooms table
CREATE TABLE public.rooms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_number TEXT NOT NULL UNIQUE,
  room_type room_type NOT NULL,
  floor_number INTEGER,
  price_per_night NUMERIC(10,2) NOT NULL,
  max_occupancy INTEGER NOT NULL,
  amenities TEXT[],
  status room_status NOT NULL DEFAULT 'available',
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create facilities table
CREATE TABLE public.facilities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  facility_type facility_type NOT NULL,
  capacity INTEGER,
  price_per_hour NUMERIC(10,2),
  description TEXT,
  amenities TEXT[],
  available BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create room bookings table
CREATE TABLE public.room_bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID NOT NULL REFERENCES public.rooms(id),
  guest_name TEXT NOT NULL,
  guest_email TEXT,
  guest_phone TEXT,
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  adults INTEGER NOT NULL DEFAULT 1,
  children INTEGER NOT NULL DEFAULT 0,
  total_nights INTEGER NOT NULL,
  rate_per_night NUMERIC(10,2) NOT NULL,
  total_amount NUMERIC(10,2) NOT NULL,
  status booking_status NOT NULL DEFAULT 'pending',
  special_requests TEXT,
  created_by UUID REFERENCES public.cashiers(user_id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create facility bookings table
CREATE TABLE public.facility_bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  facility_id UUID NOT NULL REFERENCES public.facilities(id),
  guest_name TEXT NOT NULL,
  guest_email TEXT,
  guest_phone TEXT,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  duration_hours NUMERIC(4,2) NOT NULL,
  rate_per_hour NUMERIC(10,2) NOT NULL,
  total_amount NUMERIC(10,2) NOT NULL,
  status booking_status NOT NULL DEFAULT 'pending',
  special_requests TEXT,
  created_by UUID REFERENCES public.cashiers(user_id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facility_bookings ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for rooms
CREATE POLICY "Authenticated users can view rooms" 
ON public.rooms 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage rooms" 
ON public.rooms 
FOR ALL 
USING (get_user_role(auth.uid()) = 'admin'::user_role);

-- Create RLS policies for facilities
CREATE POLICY "Authenticated users can view facilities" 
ON public.facilities 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage facilities" 
ON public.facilities 
FOR ALL 
USING (get_user_role(auth.uid()) = 'admin'::user_role);

-- Create RLS policies for room bookings
CREATE POLICY "Authenticated users can view room bookings" 
ON public.room_bookings 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can create room bookings" 
ON public.room_bookings 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage all room bookings" 
ON public.room_bookings 
FOR ALL 
USING (get_user_role(auth.uid()) = 'admin'::user_role);

-- Create RLS policies for facility bookings
CREATE POLICY "Authenticated users can view facility bookings" 
ON public.facility_bookings 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can create facility bookings" 
ON public.facility_bookings 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage all facility bookings" 
ON public.facility_bookings 
FOR ALL 
USING (get_user_role(auth.uid()) = 'admin'::user_role);

-- Create triggers for updated_at columns
CREATE TRIGGER update_rooms_updated_at
  BEFORE UPDATE ON public.rooms
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_facilities_updated_at
  BEFORE UPDATE ON public.facilities
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_room_bookings_updated_at
  BEFORE UPDATE ON public.room_bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_facility_bookings_updated_at
  BEFORE UPDATE ON public.facility_bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample room types
INSERT INTO public.rooms (room_number, room_type, floor_number, price_per_night, max_occupancy, amenities, description) VALUES
('101', 'single', 1, 80.00, 1, ARRAY['wifi', 'tv', 'ac'], 'Comfortable single room with city view'),
('102', 'twin', 1, 120.00, 2, ARRAY['wifi', 'tv', 'ac', 'mini_fridge'], 'Twin bed room perfect for friends or colleagues'),
('201', 'triple', 2, 150.00, 3, ARRAY['wifi', 'tv', 'ac', 'mini_fridge', 'sofa'], 'Spacious triple room for small groups'),
('301', 'executive', 3, 250.00, 2, ARRAY['wifi', 'tv', 'ac', 'mini_fridge', 'work_desk', 'balcony', 'premium_bathroom'], 'Luxury executive suite with premium amenities');

-- Insert sample facilities
INSERT INTO public.facilities (name, facility_type, capacity, price_per_hour, description, amenities) VALUES
('Main Swimming Pool', 'swimming_pool', 50, 25.00, 'Olympic-size swimming pool with poolside service', ARRAY['lifeguard', 'poolside_bar', 'loungers']),
('Executive Conference Room', 'conference_room', 20, 75.00, 'Premium conference room with state-of-the-art equipment', ARRAY['projector', 'wifi', 'video_conference', 'catering_service']),
('Board Room', 'conference_room', 12, 50.00, 'Intimate board room for executive meetings', ARRAY['projector', 'wifi', 'whiteboard']),
('Fitness Center', 'gym', 30, 15.00, 'Fully equipped fitness center', ARRAY['cardio_equipment', 'weights', 'personal_trainer']);