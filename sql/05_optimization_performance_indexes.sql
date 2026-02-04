-- ============================================================================
-- IA Garage Carwash - Optimization: Performance Indexes
-- Step 5: Add indexes for query optimization and faster availability checks
-- ============================================================================

-- ============================================================================
-- BOOKINGS TABLE INDEXES
-- ============================================================================

-- Index untuk cek booking availability by service, date
-- Used in: getAvailableTimeSlots() query
CREATE INDEX IF NOT EXISTS idx_bookings_service_date 
ON bookings(service_id, created_at::DATE);

-- Index untuk find bookings by customer
-- Used in: customer booking history, payment tracking
CREATE INDEX IF NOT EXISTS idx_bookings_customer_email 
ON bookings(customer_email);

-- Index untuk payment status tracking
-- Used in: payment dashboard, payment filtering
CREATE INDEX IF NOT EXISTS idx_bookings_payment_status 
ON bookings(payment_status);

-- Index untuk booking status filtering
-- Used in: admin dashboard, booking status reports
CREATE INDEX IF NOT EXISTS idx_bookings_booking_status 
ON bookings(booking_status);

-- Composite index untuk common query patterns
-- Used in: "find unpaid bookings for a service"
CREATE INDEX IF NOT EXISTS idx_bookings_service_payment 
ON bookings(service_id, payment_status);

-- ============================================================================
-- TIME_SLOTS TABLE INDEXES
-- ============================================================================

-- Index untuk find available slots for a service on specific date
-- Used in: availability checking during booking
CREATE INDEX IF NOT EXISTS idx_time_slots_service_date 
ON time_slots(service_id, booking_date);

-- Index untuk find slots by availability status
-- Used in: admin management of time slots
CREATE INDEX IF NOT EXISTS idx_time_slots_availability 
ON time_slots(is_available);

-- ============================================================================
-- TRANSACTIONS TABLE INDEXES
-- ============================================================================

-- Index untuk transaction lookup by order ID
-- Used in: Midtrans webhook callback processing
CREATE INDEX IF NOT EXISTS idx_transactions_order_id 
ON transactions(midtrans_order_id);

-- Index untuk transaction status tracking
-- Used in: payment dashboard, payment reconciliation
CREATE INDEX IF NOT EXISTS idx_transactions_status_date 
ON transactions(status, created_at);

-- ============================================================================
-- SERVICES TABLE INDEXES
-- ============================================================================

-- Index untuk find active services by category
-- Used in: booking page service listing
CREATE INDEX IF NOT EXISTS idx_services_category_active 
ON services(category_id, is_active);

-- Index untuk find services by vehicle type
-- Used in: service filtering by vehicle type
CREATE INDEX IF NOT EXISTS idx_services_vehicle_active 
ON services(vehicle_type, is_active);

-- ============================================================================
-- LOYALTY_CARDS TABLE INDEXES
-- ============================================================================

-- Index untuk fast customer lookup by phone
-- Used in: loyalty program queries
CREATE INDEX IF NOT EXISTS idx_loyalty_cards_phone 
ON loyalty_cards(customer_phone);

-- ============================================================================
-- CATEGORIES TABLE INDEXES
-- ============================================================================

-- Index untuk display order sorting
-- Used in: service category listing on frontend
CREATE INDEX IF NOT EXISTS idx_categories_display_order 
ON categories(display_order);

-- ============================================================================
-- OPERATING_HOURS TABLE INDEXES
-- ============================================================================

-- Index untuk find operating hours by day
-- Used in: availability checking for specific day
CREATE INDEX IF NOT EXISTS idx_operating_hours_day_of_week 
ON operating_hours(day_of_week);

-- ============================================================================
-- OPTIMIZATION COMPLETE
-- ============================================================================
-- Migration 05 adds:
-- ✅ 14 strategic indexes for query optimization
-- ✅ Faster availability checks
-- ✅ Better payment tracking performance
-- ✅ Improved admin dashboard responsiveness
