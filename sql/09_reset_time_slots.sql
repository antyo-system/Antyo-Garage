-- ============================================================================
-- IA Garage Carwash - Reset Time Slots
-- Delete all time_slots to regenerate fresh ones from frontend
-- ============================================================================

-- Check how many slots we have
-- SELECT COUNT(*) as total_slots, COUNT(DISTINCT booking_date) as dates FROM time_slots;

-- ⚠️ DELETE ALL TIME SLOTS ⚠️
-- Only do this if you want to regenerate all slots from scratch
DELETE FROM time_slots;

-- Verify: should be empty now
-- SELECT COUNT(*) FROM time_slots;

-- ============================================================================
-- After running this:
-- 1. Go to booking page on frontend
-- 2. Select a date and service
-- 3. System will auto-generate fresh time_slots with correct format
-- ============================================================================

-- ============================================================================
-- ALTERNATIVE: Delete only slots for specific date range
-- ============================================================================
-- DELETE FROM time_slots 
-- WHERE booking_date BETWEEN '2024-02-01' AND '2024-02-29';

-- ============================================================================
-- ALTERNATIVE: Delete only slots for specific service
-- ============================================================================
-- DELETE FROM time_slots 
-- WHERE service_id = 'UUID_HERE';
