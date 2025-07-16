-- Drop the existing restrictive INSERT policy
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.cashiers;

-- Create a new INSERT policy that allows both users to insert their own profile 
-- AND admins to insert profiles for other users
CREATE POLICY "Users can insert profiles" ON public.cashiers
FOR INSERT 
WITH CHECK (
  user_id = auth.uid() OR get_user_role(auth.uid()) = 'admin'::user_role
);