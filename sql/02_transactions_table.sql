-- ============================================================================
-- TRANSACTIONS TABLE
-- ============================================================================
-- Tabel untuk tracking semua payment transactions dari Midtrans

CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  
  -- Payment Gateway Details
  payment_gateway VARCHAR(50) NOT NULL DEFAULT 'midtrans',
  transaction_id VARCHAR(255) NOT NULL UNIQUE,
  order_id VARCHAR(255) NOT NULL UNIQUE,
  
  -- Payment Details
  amount BIGINT NOT NULL, -- Dalam rupiah
  status VARCHAR(50) NOT NULL DEFAULT 'pending', -- pending, success, failed, expired
  payment_method VARCHAR(100), -- credit_card, bank_transfer, gopay, etc
  payment_url TEXT,
  
  -- Timestamps
  expired_at TIMESTAMP WITH TIME ZONE,
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Indexes
  CONSTRAINT transaction_amount_positive CHECK (amount > 0)
);

-- Create indexes untuk performance
CREATE INDEX IF NOT EXISTS idx_transactions_booking_id ON transactions(booking_id);
CREATE INDEX IF NOT EXISTS idx_transactions_transaction_id ON transactions(transaction_id);
CREATE INDEX IF NOT EXISTS idx_transactions_order_id ON transactions(order_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at DESC);

-- Enable Row Level Security
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users dapat melihat transaction mereka sendiri
CREATE POLICY "Users can view their own transactions"
  ON transactions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM bookings
      WHERE bookings.id = transactions.booking_id
      AND bookings.customer_email = auth.jwt() ->> 'email'
    )
  );

-- RLS Policy: Service role dapat insert/update (untuk API)
CREATE POLICY "Service role can manage transactions"
  ON transactions FOR ALL
  USING (auth.role() = 'service_role');

-- Update timestamp function
CREATE OR REPLACE FUNCTION update_transaction_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger untuk updated_at
CREATE TRIGGER transaction_updated_at_trigger
  BEFORE UPDATE ON transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_transaction_timestamp();

-- ============================================================================
-- MIGRATION NOTES
-- ============================================================================
-- 
-- Untuk menjalankan migration ini:
-- 1. Buka Supabase Dashboard
-- 2. Klik "SQL Editor"
-- 3. Klik "New Query"
-- 4. Copy-paste semua isi file ini
-- 5. Klik "Run"
-- 
-- Atau gunakan Supabase CLI:
-- supabase migration new create_transactions_table
-- (paste isi file ke migration file yang dibuat)
-- supabase migration up
