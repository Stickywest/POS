-- Insert admin account into cashiers table
-- First, get the user ID for stephengioche30@gmail.com from auth.users
-- Note: This assumes the user has already signed up in the auth system

INSERT INTO public.cashiers (user_id, employee_id, name, role, active)
SELECT 
  au.id,
  'ADMIN001',
  'System Administrator',
  'admin'::user_role,
  true
FROM auth.users au
WHERE au.email = 'stephengioche30@gmail.com'
ON CONFLICT (user_id) DO UPDATE SET
  employee_id = EXCLUDED.employee_id,
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  active = EXCLUDED.active;