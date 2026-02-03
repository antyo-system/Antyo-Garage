-- Enable RLS and add basic policies for public tables
-- NOTE: This keeps current app behavior (anon access) while removing RLS warnings.

-- Helper function (idempotent)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

-- =============================
-- CATEGORIES
-- =============================
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read categories" ON public.categories;
CREATE POLICY "Public read categories"
  ON public.categories
  FOR SELECT
  USING (true);

-- =============================
-- SERVICES
-- =============================
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read services" ON public.services;
CREATE POLICY "Public read services"
  ON public.services
  FOR SELECT
  USING (true);

-- =============================
-- OPERATING HOURS
-- =============================
ALTER TABLE public.operating_hours ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read operating_hours" ON public.operating_hours;
CREATE POLICY "Public read operating_hours"
  ON public.operating_hours
  FOR SELECT
  USING (true);

-- =============================
-- TIME SLOTS
-- =============================
ALTER TABLE public.time_slots ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read time_slots" ON public.time_slots;
CREATE POLICY "Public read time_slots"
  ON public.time_slots
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Public insert time_slots" ON public.time_slots;
CREATE POLICY "Public insert time_slots"
  ON public.time_slots
  FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin update time_slots" ON public.time_slots;
CREATE POLICY "Admin update time_slots"
  ON public.time_slots
  FOR UPDATE
  USING (public.is_admin());

-- =============================
-- PROMOS
-- =============================
ALTER TABLE public.promos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read promos" ON public.promos;
CREATE POLICY "Public read promos"
  ON public.promos
  FOR SELECT
  USING (true);

-- =============================
-- BOOKINGS
-- =============================
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read bookings" ON public.bookings;
CREATE POLICY "Public read bookings"
  ON public.bookings
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Public create bookings" ON public.bookings;
CREATE POLICY "Public create bookings"
  ON public.bookings
  FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin update bookings" ON public.bookings;
CREATE POLICY "Admin update bookings"
  ON public.bookings
  FOR UPDATE
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin delete bookings" ON public.bookings;
CREATE POLICY "Admin delete bookings"
  ON public.bookings
  FOR DELETE
  USING (public.is_admin());

-- =============================
-- LOYALTY CARDS
-- =============================
ALTER TABLE public.loyalty_cards ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read loyalty_cards" ON public.loyalty_cards;
CREATE POLICY "Public read loyalty_cards"
  ON public.loyalty_cards
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Public create loyalty_cards" ON public.loyalty_cards;
CREATE POLICY "Public create loyalty_cards"
  ON public.loyalty_cards
  FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Public update loyalty_cards" ON public.loyalty_cards;
CREATE POLICY "Public update loyalty_cards"
  ON public.loyalty_cards
  FOR UPDATE
  USING (true);
