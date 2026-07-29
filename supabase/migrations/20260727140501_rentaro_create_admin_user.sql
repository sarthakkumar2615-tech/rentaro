
/*
# Create Admin User for Rentaro

Creates the admin account for the Rentaro platform.
Admin can log in at /admin/login with admin@rentaro.in / Admin@Rentaro123
*/

-- Create admin user in auth.users
INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_user_meta_data,
  is_super_admin,
  role,
  aud
)
VALUES (
  '22222222-2222-2222-2222-222222222222',
  '00000000-0000-0000-0000-000000000000',
  'admin@rentaro.in',
  crypt('Admin@Rentaro123', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"name": "Rentaro Admin", "role": "admin"}'::jsonb,
  false,
  'authenticated',
  'authenticated'
)
ON CONFLICT (id) DO NOTHING;

-- Insert admin profile
INSERT INTO profiles (id, name, email, role, status)
VALUES ('22222222-2222-2222-2222-222222222222', 'Rentaro Admin', 'admin@rentaro.in', 'admin', 'active')
ON CONFLICT (id) DO NOTHING;

