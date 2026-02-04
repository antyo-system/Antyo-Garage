-- ============================================================================
-- ENABLE RLS AND PUBLIC ACCESS POLICIES
-- ============================================================================
-- Aktivasi Row Level Security pada public tables dengan policy untuk public access

-- ============================================================================
-- HELPER FUNCTION - IS_ADMIN
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

-- ============================================================================
-- CATEGORIES TABLE
-- ============================================================================
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read categories" ON public.categories;
DROP POLICY IF EXISTS "Categories read access" ON public.categories;
DROP POLICY IF EXISTS "Categories admin write" ON public.categories;

CREATE POLICY "Public read categories"
  ON public.categories
  FOR SELECT
  USING (true);

CREATE POLICY "Admin write categories"
  ON public.categories
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- SERVICES TABLE
-- ============================================================================
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read services" ON public.services;
DROP POLICY IF EXISTS "Services read access" ON public.services;
DROP POLICY IF EXISTS "Services admin write" ON public.services;

CREATE POLICY "Public read services"
  ON public.services
  FOR SELECT
  USING (true);

CREATE POLICY "Admin write services"
  ON public.services
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- OPERATING HOURS TABLE
-- ============================================================================
ALTER TABLE public.operating_hours ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read operating_hours" ON public.operating_hours;
DROP POLICY IF EXISTS "Operating hours read access" ON public.operating_hours;
DROP POLICY IF EXISTS "Operating hours admin write" ON public.operating_hours;

CREATE POLICY "Public read operating_hours"
  ON public.operating_hours
  FOR SELECT
  USING (true);

CREATE POLICY "Admin write operating_hours"
  ON public.operating_hours
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- TIME SLOTS TABLE
-- ============================================================================
ALTER TABLE public.time_slots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read time_slots" ON public.time_slots;
DROP POLICY IF EXISTS "Time slots read access" ON public.time_slots;
DROP POLICY IF EXISTS "Time slots admin write" ON public.time_slots;
DROP POLICY IF EXISTS "Public insert time_slots" ON public.time_slots;
DROP POLICY IF EXISTS "Admin update time_slots" ON public.time_slots;

CREATE POLICY "Public read time_slots"
  ON public.time_slots
  FOR SELECT
  USING (true);

CREATE POLICY "Public insert time_slots"
  ON public.time_slots
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admin write time_slots"
  ON public.time_slots
  FOR UPDATE
  USING (public.is_admin());

-- ============================================================================
-- PROMOS TABLE
-- ============================================================================
ALTER TABLE public.promos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read promos" ON public.promos;
DROP POLICY IF EXISTS "Promos read access" ON public.promos;
DROP POLICY IF EXISTS "Promos admin write" ON public.promos;

CREATE POLICY "Public read promos"
  ON public.promos
  FOR SELECT
  USING (true);

CREATE POLICY "Admin write promos"
  ON public.promos
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- BOOKINGS TABLE
-- ============================================================================
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read bookings" ON public.bookings;
DROP POLICY IF EXISTS "Public create bookings" ON public.bookings;
DROP POLICY IF EXISTS "Admin update bookings" ON public.bookings;
DROP POLICY IF EXISTS "Admin delete bookings" ON public.bookings;

CREATE POLICY "Public read bookings"
  ON public.bookings
  FOR SELECT
  USING (true);

CREATE POLICY "Public create bookings"
  ON public.bookings
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admin update bookings"
  ON public.bookings
  FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Admin delete bookings"
  ON public.bookings
  FOR DELETE
  USING (public.is_admin());

-- ============================================================================
-- LOYALTY CARDS TABLE
-- ============================================================================
ALTER TABLE public.loyalty_cards ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read loyalty_cards" ON public.loyalty_cards;
DROP POLICY IF EXISTS "Public create loyalty_cards" ON public.loyalty_cards;
DROP POLICY IF EXISTS "Public update loyalty_cards" ON public.loyalty_cards;

CREATE POLICY "Public read loyalty_cards"
  ON public.loyalty_cards
  FOR SELECT
  USING (true);

CREATE POLICY "Public create loyalty_cards"
  ON public.loyalty_cards
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public update loyalty_cards"
  ON public.loyalty_cards
  FOR UPDATE
  USING (true);

-- ============================================================================
-- RLS ENABLED ON ALL CORE TABLES
-- ============================================================================
