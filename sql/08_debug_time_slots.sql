-- ============================================================================
-- IA Garage Carwash - Fix Time Slots RLS and Structure
-- Debug script to verify time_slots configuration
-- ============================================================================

-- 1. Check time_slots structure
-- SELECT column_name, data_type, is_nullable, column_default
-- FROM information_schema.columns
-- WHERE table_name = 'time_slots'
-- ORDER BY ordinal_position;

-- 2. Check RLS is enabled
-- SELECT tablename FROM pg_tables 
-- WHERE tablename = 'time_slots' AND schemaname = 'public';

-- 3. Check what policies exist
-- SELECT schemaname, tablename, policyname, permissive, roles, qual, with_check
-- FROM pg_policies
-- WHERE tablename = 'time_slots'
-- ORDER BY policyname;

-- 4. Try a test insert (using admin/service role if available)
-- This helps identify the actual error
-- INSERT INTO time_slots (booking_date, time_start, time_end, service_id)
-- VALUES ('2024-02-07', '09:00', '09:30', (SELECT id FROM services LIMIT 1))
-- RETURNING *;
