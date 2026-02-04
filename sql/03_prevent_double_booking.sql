-- ============================================================================
-- SUPABASE SCHEMA UPDATES FOR PREVENTING DOUBLE BOOKING
-- ============================================================================
-- Run these queries di Supabase SQL Editor untuk enable automatic time slot management

-- ============================================================================
-- 1. ADD CONSTRAINT UNTUK PREVENT DOUBLE BOOKING
-- ============================================================================
-- Memastikan tidak ada 2 booking di waktu yang sama untuk service yang sama

ALTER TABLE bookings 
ADD CONSTRAINT unique_booking_per_slot UNIQUE (service_id, time_slot_id, scheduled_date)
WHERE status != 'cancelled';

-- ============================================================================
-- 2. CREATE INDEX UNTUK FASTER TIME SLOT LOOKUPS
-- ============================================================================

CREATE INDEX idx_bookings_service_date_slot ON bookings(service_id, scheduled_date, time_slot_id)
WHERE status != 'cancelled';

CREATE INDEX idx_bookings_scheduled_date ON bookings(scheduled_date)
WHERE status IN ('pending', 'confirmed');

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
      AND b.scheduled_date = p_date
      AND b.status != 'cancelled'
    ) AS is_available
  FROM time_slots ts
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
  IF NEW.status = 'confirmed' AND OLD.status != 'confirmed' THEN
    -- Lock the time slot
    NULL;
  END IF;
  
  -- If status changed to cancelled, make slot available again
  IF NEW.status = 'cancelled' AND OLD.status != 'cancelled' THEN
    -- Slot automatically available
    NULL;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER booking_status_update_trigger
  BEFORE UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_booking_status_timestamp();

-- ============================================================================
-- 5. CREATE VIEW UNTUK BOOKED SLOTS
-- ============================================================================
-- View ini menampilkan semua slot yang sudah dibooking

CREATE OR REPLACE VIEW booked_slots AS
SELECT 
  b.service_id,
  b.scheduled_date,
  ts.id as slot_id,
  ts.time_start,
  ts.time_end,
  b.customer_name,
  b.booking_code,
  b.status
FROM bookings b
JOIN time_slots ts ON b.time_slot_id = ts.id
WHERE b.status IN ('pending', 'confirmed')
ORDER BY b.scheduled_date, ts.time_start;

-- ============================================================================
-- 6. CREATE POLICY UNTUK RLS (OPTIONAL)
-- ============================================================================
-- Hanya admin yang bisa lihat semua bookings

ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Drop existing policies jika ada
DROP POLICY IF EXISTS "Users can view own bookings" ON bookings;
DROP POLICY IF EXISTS "Admins can view all bookings" ON bookings;

-- Policy: Customers hanya bisa lihat booking mereka sendiri
CREATE POLICY "Customers can view own bookings"
  ON bookings FOR SELECT
  USING (customer_email = auth.jwt() ->> 'email');

-- Policy: Service role (backend) bisa manage semua bookings
CREATE POLICY "Service role can manage bookings"
  ON bookings FOR ALL
  USING (auth.role() = 'service_role');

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
