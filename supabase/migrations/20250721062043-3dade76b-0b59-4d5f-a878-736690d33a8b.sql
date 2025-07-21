-- Add unique constraint on user_id if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'cashiers_user_id_key'
    ) THEN
        ALTER TABLE public.cashiers ADD CONSTRAINT cashiers_user_id_key UNIQUE (user_id);
    END IF;
END
$$;

-- Insert admin account into cashiers table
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