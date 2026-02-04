-- ============================================================================
-- SUPABASE SCHEMA UPDATES FOR PREVENTING DOUBLE BOOKING
-- ============================================================================
-- Run these queries di Supabase SQL Editor untuk enable automatic time slot management

-- ============================================================================
-- 1. ADD CONSTRAINT UNTUK PREVENT DOUBLE BOOKING
-- ============================================================================
-- Memastikan tidak ada 2 booking aktif di waktu yang sama untuk service yang sama
-- Gunakan partial UNIQUE INDEX (hanya non-cancelled) agar aman dengan data existing

ALTER TABLE bookings
DROP CONSTRAINT IF EXISTS unique_booking_per_slot;

DROP INDEX IF EXISTS unique_active_booking_per_slot_idx;

-- Bersihkan duplicate aktif dulu agar index bisa dibuat
-- (sisakan booking terbaru per service_id + time_slot_id)
WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY service_id, time_slot_id
      ORDER BY created_at DESC
    ) AS rn
  FROM bookings
  WHERE booking_status != 'cancelled'
)
UPDATE bookings b
SET booking_status = 'cancelled',
    updated_at = NOW()
FROM ranked r
WHERE b.id = r.id
  AND r.rn > 1;

CREATE UNIQUE INDEX IF NOT EXISTS unique_active_booking_per_slot_idx
  ON bookings(service_id, time_slot_id)
  WHERE booking_status != 'cancelled';

-- ============================================================================
-- 2. CREATE INDEX UNTUK FASTER TIME SLOT LOOKUPS
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_bookings_service_date_slot ON bookings(service_id, created_at, time_slot_id);

CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(booking_status);

-- ============================================================================
-- 3. CREATE FUNCTION TO GET AVAILABLE TIME SLOTS
-- ============================================================================
-- Function ini return slots yang belum dibooking

CREATE OR REPLACE FUNCTION get_available_time_slots(
  p_service_id UUID,
  p_date DATE
)
RETURNS TABLE (
  slot_id UUID,
  time_start TIME,
  time_end TIME,
  is_available BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ts.id,
    ts.time_start,
    ts.time_end,
    -- Check apakah slot sudah ada booking yang tidak cancelled
    NOT EXISTS (
      SELECT 1 FROM bookings b
      WHERE b.service_id = p_service_id
      AND b.time_slot_id = ts.id
      AND (b.created_at::DATE) = p_date
      AND b.booking_status != 'cancelled'
    ) AS is_available
  FROM time_slots ts
  WHERE ts.service_id = p_service_id
  ORDER BY ts.time_start;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 4. CREATE TRIGGER TO UPDATE BOOKING STATUS TIMESTAMPS
-- ============================================================================

CREATE OR REPLACE FUNCTION update_booking_status_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  
  -- If status changed to confirmed, we can add logic here
  IF NEW.booking_status = 'confirmed' AND OLD.booking_status != 'confirmed' THEN
    -- Lock the time slot
    NULL;
  END IF;
  
  -- If status changed to cancelled, make slot available again
  IF NEW.booking_status = 'cancelled' AND OLD.booking_status != 'cancelled' THEN
    -- Slot automatically available
    NULL;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS booking_status_update_trigger ON bookings;

CREATE TRIGGER booking_status_update_trigger
  BEFORE UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_booking_status_timestamp();

-- ============================================================================
-- 5. CREATE VIEW UNTUK BOOKED SLOTS
-- ============================================================================
-- View ini menampilkan semua slot yang sudah dibooking

DROP VIEW IF EXISTS booked_slots CASCADE;

CREATE VIEW booked_slots AS
SELECT 
  b.service_id,
  b.created_at::DATE as booking_date,
  ts.id as slot_id,
  ts.time_start,
  ts.time_end,
  b.customer_name,
  b.booking_code,
  b.booking_status
FROM bookings b
JOIN time_slots ts ON b.time_slot_id = ts.id
WHERE b.booking_status IN ('pending', 'confirmed')
ORDER BY b.created_at, ts.time_start;

-- ============================================================================
-- 6. RLS POLICIES (OPTIONAL - Handle by 06_optimization_rls_policies.sql)
-- ============================================================================
-- RLS policies untuk bookings dan related access control is handled in migration 06.
-- This ensures consistency and avoids duplicate policy definitions.

-- ============================================================================
-- CARA MENGGUNAKAN:
-- ============================================================================
-- 
-- 1. Jalankan semua query di atas di Supabase SQL Editor
-- 2. Untuk get available slots:
--    SELECT * FROM get_available_time_slots('service-id-here', '2025-02-20');
-- 3. Lihat booked slots:
--    SELECT * FROM booked_slots WHERE service_id = 'service-id-here';
--
-- ============================================================================
