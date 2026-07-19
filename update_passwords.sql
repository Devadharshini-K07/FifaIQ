-- 1. Update the password for all users in the database to 'Password@123'
UPDATE auth.users
SET encrypted_password = crypt('Password@123', gen_salt('bf'));

-- 2. Temporarily set all fan emails to a unique temporary value to avoid unique constraint collisions during the bulk update
UPDATE auth.users
SET email = id || '@temp-fifaiq.com'
WHERE id IN (SELECT id FROM public.profiles WHERE role = 'fan');

-- 3. Generate sequential numbers for fans and update the profiles table
WITH numbered_fans AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY id) as rn
  FROM public.profiles
  WHERE role = 'fan'
)
UPDATE public.profiles
SET 
  full_name = 'Fan ' || nf.rn,
  email = 'fan' || nf.rn || '@gmail.com'
FROM numbered_fans nf
WHERE public.profiles.id = nf.id;

-- 4. Safely sync the new sequential emails back to the main Supabase Auth table
UPDATE auth.users
SET email = p.email
FROM public.profiles p
WHERE auth.users.id = p.id AND p.role = 'fan';
