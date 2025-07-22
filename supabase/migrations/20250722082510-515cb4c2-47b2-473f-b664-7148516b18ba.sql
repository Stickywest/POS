-- Insert sample rooms data with specified quantities
-- Single rooms (50)
INSERT INTO public.rooms (room_number, room_type, price_per_night, max_occupancy, status, description, floor_number, amenities) 
SELECT 
  'S' || LPAD(generate_series::text, 3, '0') as room_number,
  'single'::room_type,
  2500.00,
  1,
  'available'::room_status,
  'Comfortable single room with basic amenities',
  ((generate_series - 1) / 10) + 1,
  ARRAY['wifi', 'tv', 'ac', 'bathroom']
FROM generate_series(1, 50);

-- Twin rooms (56) - using twin instead of double
INSERT INTO public.rooms (room_number, room_type, price_per_night, max_occupancy, status, description, floor_number, amenities) 
SELECT 
  'T' || LPAD(generate_series::text, 3, '0') as room_number,
  'twin'::room_type,
  4000.00,
  2,
  'available'::room_status,
  'Spacious twin room perfect for couples',
  ((generate_series - 1) / 10) + 1,
  ARRAY['wifi', 'tv', 'ac', 'bathroom', 'minibar']
FROM generate_series(1, 56);

-- Triple rooms (20)
INSERT INTO public.rooms (room_number, room_type, price_per_night, max_occupancy, status, description, floor_number, amenities) 
SELECT 
  'TR' || LPAD(generate_series::text, 3, '0') as room_number,
  'triple'::room_type,
  5500.00,
  3,
  'available'::room_status,
  'Large triple room ideal for small families',
  ((generate_series - 1) / 8) + 1,
  ARRAY['wifi', 'tv', 'ac', 'bathroom', 'minibar', 'balcony']
FROM generate_series(1, 20);

-- Executive rooms (6)
INSERT INTO public.rooms (room_number, room_type, price_per_night, max_occupancy, status, description, floor_number, amenities) 
SELECT 
  'E' || LPAD(generate_series::text, 3, '0') as room_number,
  'executive'::room_type,
  8000.00,
  2,
  'available'::room_status,
  'Luxury executive room with premium amenities and city view',
  5,
  ARRAY['wifi', 'tv', 'ac', 'bathroom', 'minibar', 'balcony', 'work_desk', 'safe']
FROM generate_series(1, 6);

-- Insert sample facilities
INSERT INTO public.facilities (name, facility_type, price_per_hour, capacity, available, description, amenities) VALUES
('Olympic Swimming Pool', 'swimming_pool'::facility_type, 1500.00, 50, true, 'Large swimming pool with diving board and poolside service', ARRAY['lifeguard', 'poolside_service', 'changing_rooms']),
('Conference Room A', 'conference_room'::facility_type, 3000.00, 25, true, 'Modern conference room with AV equipment and catering options', ARRAY['projector', 'wifi', 'ac', 'catering_available']),
('Conference Room B', 'conference_room'::facility_type, 2500.00, 15, true, 'Intimate conference room perfect for small meetings', ARRAY['projector', 'wifi', 'ac']),
('Boardroom Executive', 'conference_room'::facility_type, 5000.00, 12, true, 'Premium boardroom with luxury furnishing and city view', ARRAY['projector', 'wifi', 'ac', 'catering_available', 'city_view']),
('Spa Pool', 'spa'::facility_type, 2000.00, 15, true, 'Relaxing spa pool with heated water and massage jets', ARRAY['heated', 'massage_jets', 'towel_service']),
('Kids Pool', 'swimming_pool'::facility_type, 800.00, 20, true, 'Safe shallow pool designed for children', ARRAY['lifeguard', 'shallow_water', 'play_equipment']),
('Fitness Center', 'gym'::facility_type, 1200.00, 30, true, 'Fully equipped gym with modern equipment', ARRAY['cardio_equipment', 'weights', 'personal_trainer', 'locker_rooms']);