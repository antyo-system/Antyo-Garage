-- ============================================================================
-- IA Garage Carwash - Optimization: Constraints & Transactions Table
-- Step 4: Add missing constraints and create transactions table for payment tracking
-- ============================================================================

-- ============================================================================
-- 1. ADD COMPOSITE UNIQUE CONSTRAINT TO SERVICES TABLE
-- ============================================================================
-- Prevents duplicate service names within same category (e.g., "Paket Full (Small)" 
-- can exist in both Ekonomis and Premium categories, but only once per category)

ALTER TABLE services 
ADD CONSTRAINT services_category_id_name_key UNIQUE(category_id, name);

-- ============================================================================
-- 2. CREATE TRANSACTIONS TABLE FOR MIDTRANS PAYMENT TRACKING
-- ============================================================================

CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
  amount INTEGER NOT NULL, -- dalam Rupiah
  method VARCHAR(50) NOT NULL DEFAULT 'midtrans', -- 'midtrans', 'transfer', 'cash', 'ewallet'
  status VARCHAR(50) NOT NULL DEFAULT 'pending', -- 'pending', 'settlement', 'capture', 'deny', 'cancel', 'expire'
  midtrans_transaction_id VARCHAR(100), -- Midtrans unique transaction ID
  midtrans_order_id VARCHAR(100), -- Order ID untuk Midtrans
  payment_type VARCHAR(50), -- 'credit_card', 'bank_transfer', 'e_wallet', etc
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- 3. CREATE INDEXES ON TRANSACTIONS TABLE FOR PERFORMANCE
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_transactions_booking_id ON transactions(booking_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at);
CREATE INDEX IF NOT EXISTS idx_transactions_midtrans_order_id ON transactions(midtrans_order_id);

-- ============================================================================
-- 4. ENABLE RLS ON TRANSACTIONS TABLE (for security)
-- ============================================================================

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Public can read transactions (view payment status)
CREATE POLICY "Public read transactions"
  ON transactions
  FOR SELECT
  USING (true);

-- Public can create transactions (make payments)
CREATE POLICY "Public create transactions"
  ON transactions
  FOR INSERT
  WITH CHECK (true);

-- Admin can update/delete transactions
CREATE POLICY "Admin update transactions"
  ON transactions
  FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Admin delete transactions"
  ON transactions
  FOR DELETE
  USING (public.is_admin());

-- ============================================================================
-- 5. ADD UNIQUE CONSTRAINT ON BOOKINGS TABLE FOR DOUBLE-BOOKING PREVENTION
-- ============================================================================
-- Prevents same service being booked for same time slot on same date multiple times

ALTER TABLE bookings
ADD CONSTRAINT bookings_service_slot_date_key UNIQUE(service_id, time_slot_id, created_at::DATE);

-- ============================================================================
-- OPTIMIZATION COMPLETE
-- ============================================================================
-- Migration 04 adds:
-- ✅ Composite UNIQUE constraint on services(category_id, name)
-- ✅ Transactions table for Midtrans payment tracking
-- ✅ RLS policies on transactions table
-- ✅ UNIQUE constraint for double-booking prevention
-- ✅ Indexes for transaction queries
