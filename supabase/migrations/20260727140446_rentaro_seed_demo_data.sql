
/*
# Seed Demo Properties for Rentaro

Creates 6 approved demo properties across Uttarakhand with a demo host user.
*/

-- Create demo host user in auth.users if not exists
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
  '11111111-1111-1111-1111-111111111111',
  '00000000-0000-0000-0000-000000000000',
  'demohost@rentaro.in',
  crypt('DemoHost@123', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"name": "Vikram Singh", "role": "host"}'::jsonb,
  false,
  'authenticated',
  'authenticated'
)
ON CONFLICT (id) DO NOTHING;

-- Insert demo profile
INSERT INTO profiles (id, name, email, role, phone, status)
VALUES ('11111111-1111-1111-1111-111111111111', 'Vikram Singh', 'demohost@rentaro.in', 'host', '+91 98765 11111', 'active')
ON CONFLICT (id) DO NOTHING;

-- Insert 6 demo properties
INSERT INTO properties (id, host_id, apartment_name, description, location, rent, bedrooms, bathrooms, furnishing, amenities, status, category, max_guests)
VALUES
(
  'aaaaaaaa-0000-0000-0000-000000000001',
  '11111111-1111-1111-1111-111111111111',
  'Lakeside View Studio — Nainital',
  'A cozy studio with breathtaking views of Naini Lake. Perfect for couples or solo travellers seeking peace and tranquility in the hills. Wake up to misty lake views and chirping birds. Walking distance to Mall Road and all major attractions.',
  'Nainital',
  3500,
  1,
  1,
  'fully',
  ARRAY['WiFi', 'Hot Water', 'Mountain View', 'Parking', 'Kitchen', 'Balcony'],
  'approved',
  'apartment',
  2
),
(
  'aaaaaaaa-0000-0000-0000-000000000002',
  '11111111-1111-1111-1111-111111111111',
  'Ganga View Premium Apartment — Rishikesh',
  'Stunning 2BHK with direct Ganges river views. Ideal for yoga retreats, spiritual travellers, or adventure seekers. Minutes from Laxman Jhula and famous yoga ashrams.',
  'Rishikesh',
  5500,
  2,
  2,
  'fully',
  ARRAY['WiFi', 'Air Conditioning', 'Hot Water', 'Kitchen', 'Washing Machine', 'Mountain View', 'Parking'],
  'approved',
  'apartment',
  4
),
(
  'aaaaaaaa-0000-0000-0000-000000000003',
  '11111111-1111-1111-1111-111111111111',
  'Forest Retreat Apartment — Mukteshwar',
  'Nestled in dense oak and rhododendron forests at 7500ft altitude. The apartment offers panoramic Himalayan views and crisp mountain air. Perfect escape from city life.',
  'Mukteshwar',
  4200,
  1,
  1,
  'semi',
  ARRAY['WiFi', 'Hot Water', 'Mountain View', 'Bonfire Area', 'Kitchen', 'Parking'],
  'approved',
  'apartment',
  2
),
(
  'aaaaaaaa-0000-0000-0000-000000000004',
  '11111111-1111-1111-1111-111111111111',
  'Heritage Cottage Suite — Landour',
  'A beautifully restored heritage cottage in the charming hill town of Landour. Stone walls, wooden floors, and vintage charm. Steps away from Char Dukan.',
  'Landour',
  6500,
  2,
  1,
  'fully',
  ARRAY['WiFi', 'Hot Water', 'Mountain View', 'Kitchen', 'Garden', 'Pet Friendly'],
  'approved',
  'apartment',
  3
),
(
  'aaaaaaaa-0000-0000-0000-000000000005',
  '11111111-1111-1111-1111-111111111111',
  'City View Apartment — Dehradun',
  'A modern 3BHK apartment in the heart of Dehradun with panoramic city and Shivalik hill views. Fully equipped kitchen, 24x7 power backup, and secure parking.',
  'Dehradun',
  4800,
  3,
  2,
  'fully',
  ARRAY['WiFi', 'Air Conditioning', 'Parking', 'Kitchen', 'Washing Machine', 'Power Backup', 'Lift', 'Security'],
  'approved',
  'apartment',
  6
),
(
  'aaaaaaaa-0000-0000-0000-000000000006',
  '11111111-1111-1111-1111-111111111111',
  'Himalayan Panorama Villa — Pithoragarh',
  'Experience the "Little Kashmir of India" from this stunning apartment with unobstructed views of Panchachuli peaks. Wild, serene, and unspoilt — the perfect offbeat retreat.',
  'Pithoragarh',
  5200,
  2,
  2,
  'semi',
  ARRAY['WiFi', 'Hot Water', 'Mountain View', 'Kitchen', 'Bonfire Area', 'Balcony'],
  'approved',
  'apartment',
  4
)
ON CONFLICT (id) DO NOTHING;

-- Insert images
INSERT INTO property_images (property_id, image_url, is_primary)
VALUES
('aaaaaaaa-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80', true),
('aaaaaaaa-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80', false),
('aaaaaaaa-0000-0000-0000-000000000002', 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80', true),
('aaaaaaaa-0000-0000-0000-000000000002', 'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800&q=80', false),
('aaaaaaaa-0000-0000-0000-000000000003', 'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800&q=80', true),
('aaaaaaaa-0000-0000-0000-000000000004', 'https://images.unsplash.com/photo-1588880331179-bc9b93a8cb5e?w=800&q=80', true),
('aaaaaaaa-0000-0000-0000-000000000004', 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80', false),
('aaaaaaaa-0000-0000-0000-000000000005', 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80', true),
('aaaaaaaa-0000-0000-0000-000000000006', 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80', true)
ON CONFLICT DO NOTHING;
