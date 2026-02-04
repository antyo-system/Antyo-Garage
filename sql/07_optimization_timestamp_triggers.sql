-- ============================================================================
-- IA Garage Carwash - Optimization: Timestamp Triggers
-- Step 7: Add automatic updated_at timestamp management with triggers
-- ============================================================================

-- ============================================================================
-- 1. CREATE GENERIC TIMESTAMP UPDATE FUNCTION
-- ============================================================================
-- This function will be used by all triggers to update the updated_at column

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 2. CREATE TRIGGERS FOR ALL TABLES WITH UPDATED_AT COLUMN
-- ============================================================================

-- ============================================================================
-- CATEGORIES TABLE TRIGGER
-- ============================================================================
DROP TRIGGER IF EXISTS update_categories_updated_at ON categories;

CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- SERVICES TABLE TRIGGER
-- ============================================================================
DROP TRIGGER IF EXISTS update_services_updated_at ON services;

CREATE TRIGGER update_services_updated_at
  BEFORE UPDATE ON services
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- OPERATING_HOURS TABLE TRIGGER
-- ============================================================================
DROP TRIGGER IF EXISTS update_operating_hours_updated_at ON operating_hours;

CREATE TRIGGER update_operating_hours_updated_at
  BEFORE UPDATE ON operating_hours
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- TIME_SLOTS TABLE TRIGGER
-- ============================================================================
DROP TRIGGER IF EXISTS update_time_slots_updated_at ON time_slots;

CREATE TRIGGER update_time_slots_updated_at
  BEFORE UPDATE ON time_slots
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- BOOKINGS TABLE TRIGGER
-- ============================================================================
DROP TRIGGER IF EXISTS update_bookings_updated_at ON bookings;

CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- PROMOS TABLE TRIGGER
-- ============================================================================
DROP TRIGGER IF EXISTS update_promos_updated_at ON promos;

CREATE TRIGGER update_promos_updated_at
  BEFORE UPDATE ON promos
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- LOYALTY_CARDS TABLE TRIGGER
-- ============================================================================
DROP TRIGGER IF EXISTS update_loyalty_cards_updated_at ON loyalty_cards;

CREATE TRIGGER update_loyalty_cards_updated_at
  BEFORE UPDATE ON loyalty_cards
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- TRANSACTIONS TABLE TRIGGER
-- ============================================================================
DROP TRIGGER IF EXISTS update_transactions_updated_at ON transactions;

CREATE TRIGGER update_transactions_updated_at
  BEFORE UPDATE ON transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- 3. VERIFY TRIGGERS ARE WORKING (TEST QUERY)
-- ============================================================================
-- After running this migration, test with:
-- UPDATE categories SET description = 'test' WHERE id = (SELECT id FROM categories LIMIT 1);
-- SELECT updated_at FROM categories WHERE id = (SELECT id FROM categories LIMIT 1);
-- The updated_at should reflect current timestamp

-- ============================================================================
-- AUTOMATION COMPLETE
-- ============================================================================
-- Migration 07 adds:
-- ✅ Generic update_updated_at_column() function
-- ✅ Triggers on 8 tables for automatic timestamp updates
-- ✅ Automatic updated_at management on every UPDATE
-- ✅ Clean audit trail for all record modifications
