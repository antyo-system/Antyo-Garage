-- ============================================================================
-- IA Garage Carwash - Reset Time Slots Data
-- Truncate all time slots (cascade to handle foreign key constraints)
-- ============================================================================

-- Reset all time slots
-- Using CASCADE to handle foreign key constraint from bookings table
TRUNCATE TABLE time_slots CASCADE;

-- Verify: should have 0 rows
SELECT COUNT(*) as total_slots FROM time_slots;

-- Optional: Check bookings table (should be empty if cascaded)
-- SELECT COUNT(*) as total_bookings FROM bookings;
