-- ============================================================================
-- IA Garage Carwash - Optimization: Constraints & Transactions Table
-- Step 4: Add missing constraints and create transactions table for payment tracking
-- ============================================================================

-- ============================================================================
-- 1. ADD COMPOSITE UNIQUE CONSTRAINT TO SERVICES TABLE
-- ============================================================================
-- Prevents duplicate service names within same category (e.g., "Paket Full (Small)" 
-- can exist in both Ekonomis and Premium categories, but only once per category)

-- Bersihkan duplicate dulu agar constraint bisa dibuat
WITH ranked AS (
  SELECT
    id,
    FIRST_VALUE(id) OVER (
      PARTITION BY category_id, name
      ORDER BY created_at DESC
    ) AS keep_id,
    ROW_NUMBER() OVER (
      PARTITION BY category_id, name
      ORDER BY created_at DESC
    ) AS rn
  FROM services
)
UPDATE time_slots ts
SET service_id = r.keep_id
FROM ranked r
WHERE ts.service_id = r.id
  AND r.rn > 1;

WITH ranked AS (
  SELECT
    id,
    FIRST_VALUE(id) OVER (
      PARTITION BY category_id, name
      ORDER BY created_at DESC
    ) AS keep_id,
    ROW_NUMBER() OVER (
      PARTITION BY category_id, name
      ORDER BY created_at DESC
    ) AS rn
  FROM services
)
UPDATE bookings b
SET service_id = r.keep_id
FROM ranked r
WHERE b.service_id = r.id
  AND r.rn > 1;

WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY category_id, name
      ORDER BY created_at DESC
    ) AS rn
  FROM services
)
DELETE FROM services s
USING ranked r
WHERE s.id = r.id
  AND r.rn > 1;

ALTER TABLE services 
ADD CONSTRAINT services_category_id_name_key UNIQUE(category_id, name);

-- ============================================================================
-- 2. TRANSACTIONS TABLE (Handled in 02/06/07)
-- ============================================================================
-- Transactions table + indexes + RLS + triggers sudah dibuat di:
-- - 02_transactions_table.sql
-- - 06_optimization_rls_policies.sql
-- - 07_optimization_timestamp_triggers.sql
-- Agar tidak konflik schema/column (order_id vs midtrans_order_id),
-- bagian transactions tidak dibuat ulang di migration 04.

-- ============================================================================
-- OPTIMIZATION COMPLETE
-- ============================================================================
-- Migration 04 adds:
-- ✅ Composite UNIQUE constraint on services(category_id, name)
