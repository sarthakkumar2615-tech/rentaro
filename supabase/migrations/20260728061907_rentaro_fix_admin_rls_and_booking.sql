
/*
# Fix RLS policies for admin overrides + booking confirmation

## Problem
1. Admin cannot delete hosts/guests/properties — no DELETE/UPDATE policies for admin role.
   Deletes fail silently at the database, so items reappear after re-fetch.
2. Admin cannot approve/reject properties — no UPDATE policy for admin on properties.
3. Unauthenticated guests cannot read their booking back after submitting — no SELECT
   policy for anon on bookings, so the confirmation page shows "Booking not found."
4. Admin properties page cannot see pending/rejected properties — only approved + own-host
   SELECT policies exist.

## Changes
1. Add SELECT policy on bookings for anon + authenticated (so guest confirmation page works
   and admin can see all bookings).
2. Add UPDATE policy on bookings for admin (cancel bookings).
3. Add DELETE policy on bookings for admin.
4. Add UPDATE + DELETE policies on profiles for admin (suspend/delete hosts).
5. Add UPDATE + DELETE policies on properties for admin (approve/reject/delete).
6. Add DELETE policy on property_images for admin (cascade on real delete).
7. Add SELECT policy on properties for admin (see all statuses).

All admin policies check: EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin').
*/

-- bookings: allow anon + authenticated to SELECT (guests see their confirmation, admin sees all)
DROP POLICY IF EXISTS "bookings_select_any" ON bookings;
CREATE POLICY "bookings_select_any" ON bookings FOR SELECT
  TO anon, authenticated USING (true);

-- bookings: admin can UPDATE any booking (cancel)
DROP POLICY IF EXISTS "bookings_update_admin" ON bookings;
CREATE POLICY "bookings_update_admin" ON bookings FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- bookings: admin can DELETE any booking
DROP POLICY IF EXISTS "bookings_delete_admin" ON bookings;
CREATE POLICY "bookings_delete_admin" ON bookings FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- profiles: admin can UPDATE any profile (suspend/activate hosts)
DROP POLICY IF EXISTS "profiles_update_admin" ON profiles;
CREATE POLICY "profiles_update_admin" ON profiles FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );

-- profiles: admin can DELETE any profile
DROP POLICY IF EXISTS "profiles_delete_admin" ON profiles;
CREATE POLICY "profiles_delete_admin" ON profiles FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
  );

-- properties: admin can SELECT all properties (any status)
DROP POLICY IF EXISTS "properties_select_admin" ON properties;
CREATE POLICY "properties_select_admin" ON properties FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- properties: admin can UPDATE any property (approve/reject)
DROP POLICY IF EXISTS "properties_update_admin" ON properties;
CREATE POLICY "properties_update_admin" ON properties FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- properties: admin can DELETE any property (permanent deletion)
DROP POLICY IF EXISTS "properties_delete_admin" ON properties;
CREATE POLICY "properties_delete_admin" ON properties FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- property_images: admin can DELETE any image (cascade support)
DROP POLICY IF EXISTS "property_images_delete_admin" ON property_images;
CREATE POLICY "property_images_delete_admin" ON property_images FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );
