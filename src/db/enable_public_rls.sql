-- ============================================
-- ENABLE RLS AND PUBLIC READ ACCESS
-- ============================================
-- Script ini mengaktifkan RLS pada public tables dan memberikan akses read ke public

-- ============================================
-- CATEGORIES TABLE
-- ============================================
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Categories read access" ON categories;
DROP POLICY IF EXISTS "Categories admin write" ON categories;

-- Public read access untuk categories
CREATE POLICY "Categories read access"
  ON categories
  FOR SELECT
  USING (true);

-- Admin write access untuk categories
CREATE POLICY "Categories admin write"
  ON categories
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================
-- SERVICES TABLE
-- ============================================
ALTER TABLE services ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Services read access" ON services;
DROP POLICY IF EXISTS "Services admin write" ON services;

-- Public read access untuk services
CREATE POLICY "Services read access"
  ON services
  FOR SELECT
  USING (true);

-- Admin write access untuk services
CREATE POLICY "Services admin write"
  ON services
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================
-- VEHICLE TYPES TABLE (jika ada)
-- ============================================
-- Tabel vehicle_types opsional, skip jika tidak ada

-- ============================================
-- TIME SLOTS TABLE
-- ============================================
ALTER TABLE time_slots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Time slots read access" ON time_slots;
DROP POLICY IF EXISTS "Time slots admin write" ON time_slots;

CREATE POLICY "Time slots read access"
  ON time_slots
  FOR SELECT
  USING (true);

CREATE POLICY "Time slots admin write"
  ON time_slots
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================
-- OPERATING HOURS TABLE
-- ============================================
ALTER TABLE operating_hours ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Operating hours read access" ON operating_hours;
DROP POLICY IF EXISTS "Operating hours admin write" ON operating_hours;

CREATE POLICY "Operating hours read access"
  ON operating_hours
  FOR SELECT
  USING (true);

CREATE POLICY "Operating hours admin write"
  ON operating_hours
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================
-- PROMOS TABLE
-- ============================================
ALTER TABLE promos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Promos read access" ON promos;
DROP POLICY IF EXISTS "Promos admin write" ON promos;

CREATE POLICY "Promos read access"
  ON promos
  FOR SELECT
  USING (true);

CREATE POLICY "Promos admin write"
  ON promos
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================
-- BOOKINGS TABLE (opsional - struktur bisa berbeda)
-- ============================================
-- Skip untuk sekarang, akan setup nanti setelah cek struktur tabelnya
