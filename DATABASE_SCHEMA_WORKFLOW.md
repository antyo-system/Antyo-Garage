# Database Schema & Workflow - IA Garage Carwash

Panduan lengkap untuk memahami struktur database dan alur kerja sistem booking IA Garage.

---

## 📊 Database Entity Relationship Diagram (ERD)

```
┌─────────────────────┐
│    CATEGORIES       │
├─────────────────────┤
│ id (PK)             │
│ name                │
│ description         │
│ display_order       │
└──────────┬──────────┘
           │
           │ 1:N
           │
           ▼
┌─────────────────────┐         ┌─────────────────────┐
│     SERVICES        │         │  OPERATING_HOURS    │
├─────────────────────┤         ├─────────────────────┤
│ id (PK)             │         │ id (PK)             │
│ category_id (FK)    │         │ day_of_week         │
│ name                │         │ open_time           │
│ description         │         │ close_time          │
│ price               │         │ is_active           │
│ duration_minutes    │         └─────────────────────┘
│ vehicle_type        │
│ size                │
│ display_order       │
│ is_active           │
└──────────┬──────────┘
           │
           │ 1:N
           │
           ▼
┌─────────────────────┐
│    TIME_SLOTS       │◄───────────────┐
├─────────────────────┤                │
│ id (PK)             │                │
│ service_id (FK)     │                │
│ booking_date        │                │
│ time_start          │                │
│ time_end            │                │
│ is_available        │                │
│ max_concurrent      │                │
│ booked_count        │                │
└──────────┬──────────┘                │
           │                           │
           │ 1:N                       │
           │                           │
           ▼                           │
┌─────────────────────┐                │
│     BOOKINGS        │                │
├─────────────────────┤                │
│ id (PK)             │                │
│ booking_code (UQ)   │                │
│ service_id (FK)     │────────────────┘
│ time_slot_id (FK)   │────────────────┐
│ customer_name       │                │
│ customer_email      │                │
│ customer_phone      │                │
│ vehicle_plate       │                │
│ vehicle_color       │                │
│ notes               │                │
│ payment_method      │                │
│ payment_status      │                │
│ booking_status      │                │
│ total_price         │                │
│ created_at          │                │
│ updated_at          │                │
└──────────┬──────────┘                │
           │                           │
           │ 1:1                       │
           │                           │
           ▼                           │
┌─────────────────────┐                │
│     PAYMENTS        │                │
├─────────────────────┤                │
│ id (PK)             │                │
│ booking_id (FK)     │                │
│ amount              │                │
│ payment_method      │                │
│ payment_status      │                │
│ transaction_id      │                │
│ paid_at             │                │
└─────────────────────┘                │
                                       │
┌─────────────────────┐                │
│    LOYALTY_CARDS    │                │
├─────────────────────┤                │
│ id (PK)             │                │
│ user_id             │                │
│ points              │                │
│ card_number         │                │
│ tier                │                │
└─────────────────────┘                │
                                       │
┌─────────────────────┐                │
│       PROMOS        │                │
├─────────────────────┤                │
│ id (PK)             │                │
│ name                │                │
│ description         │                │
│ discount_type       │                │
│ discount_value      │                │
│ valid_from          │                │
│ valid_until         │                │
│ is_active           │                │
└─────────────────────┘                │
                                       │
                                       │
                        (Relationships) │
```

---

## 🔄 Complete Booking Workflow

### Phase 1: User Booking Journey

```
┌────────────────────────────────────────────────────────────────┐
│                     USER BOOKING FLOW                          │
└────────────────────────────────────────────────────────────────┘

1. LANDING PAGE
   ↓
   User: Browse services
   ↓
   Frontend: GET /api/services
   ↓
   Database: SELECT * FROM services WHERE is_active = true
   ↓
   Return: List of 29 services grouped by category

2. SERVICE SELECTION
   ↓
   User: Click "Book Now" on Service X
   ↓
   Frontend: Navigate to /booking?service_id=X
   ↓
   UI: Show booking form pre-filled

3. DATE SELECTION
   ↓
   User: Select date (e.g., 2026-02-10)
   ↓
   Frontend: GET /api/time-slots?date=2026-02-10&service_id=X
   ↓
   Database Query:
   ┌──────────────────────────────────────────────────────────┐
   │ SELECT ts.*                                              │
   │ FROM time_slots ts                                       │
   │ WHERE ts.booking_date = '2026-02-10'                    │
   │   AND ts.service_id = 'X'                               │
   │   AND ts.is_available = true                            │
   │   AND ts.booked_count < ts.max_concurrent_bookings      │
   │ ORDER BY ts.time_start                                   │
   └──────────────────────────────────────────────────────────┘
   ↓
   Return: Available time slots [08:00, 08:35, 09:10...]

4. TIME SLOT SELECTION
   ↓
   User: Choose 08:00-08:30
   ↓
   Frontend: Store selected_time_slot_id

5. FORM COMPLETION
   ↓
   User: Fill form
   ├─ Customer name
   ├─ Email
   ├─ Phone
   ├─ Vehicle plate
   ├─ Vehicle color
   └─ Notes (optional)

6. REVIEW & CONFIRM
   ↓
   User: Click "Confirm Booking"
   ↓
   Frontend: POST /api/bookings
   ├─ Body: booking_data
   └─ Validation: All required fields

7. DATABASE TRANSACTION
   ↓
   Backend: Start Transaction
   │
   ├─ Step 1: Check slot availability
   │  ┌──────────────────────────────────────────────────────┐
   │  │ SELECT booked_count, max_concurrent_bookings         │
   │  │ FROM time_slots                                      │
   │  │ WHERE id = selected_time_slot_id                     │
   │  │ FOR UPDATE  -- Lock row                              │
   │  └──────────────────────────────────────────────────────┘
   │
   ├─ Step 2: Validate (booked_count < max_concurrent)
   │  ├─ If FULL → ROLLBACK, return error ❌
   │  └─ If AVAILABLE → Continue ✅
   │
   ├─ Step 3: Generate booking_code
   │  └─ Format: BK-YYYYMMDD-XXXX (e.g., BK-20260210-A3F2)
   │
   ├─ Step 4: Insert booking
   │  ┌──────────────────────────────────────────────────────┐
   │  │ INSERT INTO bookings (                               │
   │  │   booking_code,                                      │
   │  │   service_id,                                        │
   │  │   time_slot_id,                                      │
   │  │   customer_name,                                     │
   │  │   customer_email,                                    │
   │  │   customer_phone,                                    │
   │  │   vehicle_plate,                                     │
   │  │   vehicle_color,                                     │
   │  │   notes,                                             │
   │  │   total_price,                                       │
   │  │   payment_method,                                    │
   │  │   payment_status,                                    │
   │  │   booking_status,                                    │
   │  │   created_at                                         │
   │  │ ) VALUES (...)                                       │
   │  │ RETURNING id                                         │
   │  └──────────────────────────────────────────────────────┘
   │
   ├─ Step 5: Update time_slot booked_count
   │  ┌──────────────────────────────────────────────────────┐
   │  │ UPDATE time_slots                                    │
   │  │ SET booked_count = booked_count + 1                  │
   │  │ WHERE id = selected_time_slot_id                     │
   │  └──────────────────────────────────────────────────────┘
   │
   └─ Step 6: Commit Transaction
      ├─ Success → Return booking_id ✅
      └─ Error → ROLLBACK ❌

8. PAYMENT PROCESS
   ↓
   If payment_method = 'transfer':
   ├─ Frontend: Redirect to payment gateway (Midtrans)
   ├─ User: Complete payment
   ├─ Webhook: POST /api/midtrans/callback
   ├─ Backend: Update payment_status = 'paid'
   └─ Update booking_status = 'confirmed'
   
   If payment_method = 'cash':
   ├─ payment_status = 'pending'
   └─ booking_status = 'pending'

9. CONFIRMATION
   ↓
   Backend: Send email confirmation
   ├─ To: customer_email
   ├─ Subject: "Booking Confirmed - BK-20260210-A3F2"
   └─ Body: Booking details + QR code
   ↓
   Frontend: Show success page
   ├─ Booking code
   ├─ Service name
   ├─ Date & time
   └─ Total price

10. USER DASHBOARD
    ↓
    User: View booking history
    ↓
    Frontend: GET /api/user/bookings
    ↓
    Database:
    ┌──────────────────────────────────────────────────────────┐
    │ SELECT b.*, s.name as service_name, ts.time_start       │
    │ FROM bookings b                                          │
    │ JOIN services s ON b.service_id = s.id                  │
    │ JOIN time_slots ts ON b.time_slot_id = ts.id            │
    │ WHERE b.customer_email = 'user@email.com'               │
    │ ORDER BY b.created_at DESC                               │
    └──────────────────────────────────────────────────────────┘
```

---

### Phase 2: Admin Management Flow

```
┌────────────────────────────────────────────────────────────────┐
│                   ADMIN MANAGEMENT FLOW                        │
└────────────────────────────────────────────────────────────────┘

1. TIME SLOTS GENERATION (Monthly)
   ↓
   Admin: Click "Generate 1 Bulan"
   ↓
   Backend: adminGenerateMonthTimeSlots()
   │
   ├─ Get current month range (Feb 1-28, 2026)
   ├─ Get all active services (29 services)
   ├─ Get operating hours (08:00-22:00)
   │
   └─ For each date in month:
      └─ For each service:
         │
         ├─ Check existing slots
         │  ┌────────────────────────────────────────────────┐
         │  │ SELECT id FROM time_slots                      │
         │  │ WHERE booking_date = current_date              │
         │  │   AND service_id = current_service             │
         │  └────────────────────────────────────────────────┘
         │
         ├─ If exists → SKIP (prevent duplicate)
         │
         └─ If not exists → Generate slots
            │
            ├─ Calculate slot intervals
            │  └─ Interval = service.duration_minutes + 5 min gap
            │
            ├─ Generate slots array
            │  └─ From 08:00 to 22:00 with calculated interval
            │
            └─ Batch INSERT
               ┌────────────────────────────────────────────────┐
               │ INSERT INTO time_slots (                       │
               │   service_id,                                  │
               │   booking_date,                                │
               │   time_start,                                  │
               │   time_end,                                    │
               │   is_available,                                │
               │   max_concurrent_bookings,                     │
               │   booked_count                                 │
               │ ) VALUES (...24 slots per service per day)     │
               └────────────────────────────────────────────────┘
   ↓
   Result: 19,488 slots created for February 2026 ✅

2. BOOKING MANAGEMENT
   ↓
   Admin: View all bookings
   ↓
   Frontend: GET /api/admin/bookings
   ↓
   Database:
   ┌──────────────────────────────────────────────────────────┐
   │ SELECT                                                   │
   │   b.*,                                                   │
   │   s.name as service_name,                               │
   │   c.name as category_name,                              │
   │   ts.booking_date,                                      │
   │   ts.time_start,                                         │
   │   ts.time_end                                            │
   │ FROM bookings b                                          │
   │ JOIN services s ON b.service_id = s.id                  │
   │ JOIN categories c ON s.category_id = c.id               │
   │ JOIN time_slots ts ON b.time_slot_id = ts.id            │
   │ WHERE ts.booking_date >= CURRENT_DATE                    │
   │ ORDER BY ts.booking_date, ts.time_start                  │
   └──────────────────────────────────────────────────────────┘
   ↓
   Admin Actions:
   ├─ Update booking_status (pending → confirmed)
   ├─ Update payment_status (pending → paid)
   ├─ Cancel booking
   │  └─ Trigger: UPDATE time_slots booked_count - 1
   └─ Mark as completed

3. WALK-IN BOOKING
   ↓
   Customer: Walk-in tanpa booking online
   ↓
   Admin: Manual booking via dashboard
   │
   ├─ Select service
   ├─ Select available time slot TODAY
   ├─ Fill customer details
   ├─ Payment method: CASH
   └─ Click "Create Booking"
   ↓
   Same transaction flow as user booking
   ↓
   Booking status: confirmed (immediate)
   Payment status: paid (cash received)

4. SERVICE MANAGEMENT
   ↓
   Admin: CRUD operations on services
   │
   ├─ CREATE: Add new service
   │  └─ INSERT INTO services
   │
   ├─ UPDATE: Edit service
   │  └─ UPDATE services SET ... WHERE id = X
   │
   ├─ DELETE: Soft delete
   │  └─ UPDATE services SET is_active = false WHERE id = X
   │
   └─ Effect on time_slots:
      └─ New time slots will only generate for is_active = true
```

---

## 🔐 Row Level Security (RLS) Policies

```sql
-- SERVICES: Public read, Admin write
CREATE POLICY "Public read services"
  ON services FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admin manage services"
  ON services FOR ALL
  USING (auth.jwt() ->> 'role' = 'admin');

-- TIME_SLOTS: Public read/insert/update, Admin delete
CREATE POLICY "Public read time_slots"
  ON time_slots FOR SELECT
  USING (true);

CREATE POLICY "Public insert time_slots"
  ON time_slots FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public update time_slots"
  ON time_slots FOR UPDATE
  USING (true);

CREATE POLICY "Admin delete time_slots"
  ON time_slots FOR DELETE
  USING (auth.jwt() ->> 'role' = 'admin');

-- BOOKINGS: Users own bookings, Admin all
CREATE POLICY "Users see own bookings"
  ON bookings FOR SELECT
  USING (customer_email = auth.jwt() ->> 'email');

CREATE POLICY "Admin see all bookings"
  ON bookings FOR SELECT
  USING (auth.jwt() ->> 'role' = 'admin');

CREATE POLICY "Users create bookings"
  ON bookings FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admin manage bookings"
  ON bookings FOR ALL
  USING (auth.jwt() ->> 'role' = 'admin');
```

---

## 📈 Booking State Machine

```
┌─────────────────────────────────────────────────────────────┐
│              BOOKING STATUS STATE MACHINE                   │
└─────────────────────────────────────────────────────────────┘

                    ┌──────────┐
                    │  CREATE  │
                    └────┬─────┘
                         │
                         ▼
                 ┌──────────────┐
                 │   PENDING    │◄───────────┐
                 │              │            │
                 └─┬──────────┬─┘            │
                   │          │              │
       User pays   │          │ User cancels │
       (transfer)  │          │              │
                   │          │              │
                   ▼          ▼              │
         ┌──────────────┐  ┌──────────────┐ │
         │  CONFIRMED   │  │  CANCELLED   │ │
         │              │  │              │ │
         └──────┬───────┘  └──────────────┘ │
                │                            │
    Service done│                            │
                │                            │
                ▼                            │
         ┌──────────────┐                   │
         │  COMPLETED   │                   │
         │              │                   │
         └──────────────┘                   │
                                            │
         Admin can manually:                │
         - Cancel any status ───────────────┘
         - Confirm pending
         - Complete confirmed

PAYMENT STATUS PAIRING:
├─ pending + pending    → User belum bayar (cash/transfer)
├─ confirmed + paid     → User sudah bayar (transfer complete)
├─ completed + paid     → Service selesai
└─ cancelled + [any]    → Booking dibatalkan
```

---

## 🔍 Common Database Queries

### 1. Get Available Time Slots for Booking

```sql
-- User selects: Service ID + Date
-- Return: Available time slots

SELECT 
  ts.id,
  ts.time_start,
  ts.time_end,
  ts.booked_count,
  ts.max_concurrent_bookings,
  (ts.max_concurrent_bookings - ts.booked_count) as slots_available
FROM time_slots ts
WHERE ts.booking_date = '2026-02-10'
  AND ts.service_id = 'carwash_small_medium'
  AND ts.is_available = true
  AND ts.booked_count < ts.max_concurrent_bookings
ORDER BY ts.time_start;
```

### 2. Get User Booking History

```sql
-- User dashboard: Show all bookings with details

SELECT 
  b.id,
  b.booking_code,
  b.booking_status,
  b.payment_status,
  b.total_price,
  b.created_at,
  s.name as service_name,
  s.duration_minutes,
  c.name as category_name,
  ts.booking_date,
  ts.time_start,
  ts.time_end
FROM bookings b
INNER JOIN services s ON b.service_id = s.id
INNER JOIN categories c ON s.category_id = c.id
INNER JOIN time_slots ts ON b.time_slot_id = ts.id
WHERE b.customer_email = 'user@example.com'
ORDER BY b.created_at DESC
LIMIT 20;
```

### 3. Admin Dashboard - Today's Bookings

```sql
-- Admin sees all bookings for today

SELECT 
  b.booking_code,
  b.customer_name,
  b.customer_phone,
  b.vehicle_plate,
  b.booking_status,
  b.payment_status,
  s.name as service_name,
  ts.time_start,
  ts.time_end
FROM bookings b
INNER JOIN services s ON b.service_id = s.id
INNER JOIN time_slots ts ON b.time_slot_id = ts.id
WHERE ts.booking_date = CURRENT_DATE
  AND b.booking_status != 'cancelled'
ORDER BY ts.time_start;
```

### 4. Monthly Revenue Report

```sql
-- Admin analytics: Revenue per month

SELECT 
  DATE_TRUNC('month', ts.booking_date) as month,
  COUNT(b.id) as total_bookings,
  SUM(b.total_price) as total_revenue,
  COUNT(CASE WHEN b.booking_status = 'completed' THEN 1 END) as completed_bookings,
  COUNT(CASE WHEN b.booking_status = 'cancelled' THEN 1 END) as cancelled_bookings
FROM bookings b
INNER JOIN time_slots ts ON b.time_slot_id = ts.id
WHERE b.payment_status = 'paid'
GROUP BY DATE_TRUNC('month', ts.booking_date)
ORDER BY month DESC;
```

### 5. Service Popularity Analysis

```sql
-- Which services are most booked?

SELECT 
  s.name as service_name,
  c.name as category_name,
  COUNT(b.id) as booking_count,
  SUM(b.total_price) as total_revenue,
  AVG(b.total_price) as avg_price
FROM bookings b
INNER JOIN services s ON b.service_id = s.id
INNER JOIN categories c ON s.category_id = c.id
WHERE b.booking_status = 'completed'
  AND b.payment_status = 'paid'
GROUP BY s.id, s.name, c.name
ORDER BY booking_count DESC
LIMIT 10;
```

### 6. Peak Hours Analysis

```sql
-- What time slots are most popular?

SELECT 
  ts.time_start,
  COUNT(b.id) as booking_count
FROM bookings b
INNER JOIN time_slots ts ON b.time_slot_id = ts.id
WHERE b.booking_status != 'cancelled'
  AND ts.booking_date >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY ts.time_start
ORDER BY booking_count DESC;
```

---

## 🛠️ Database Maintenance

### Scheduled Tasks

```sql
-- 1. Clean up old pending bookings (run daily)
-- Bookings pending > 24 hours = auto-cancel

UPDATE bookings
SET booking_status = 'cancelled'
WHERE booking_status = 'pending'
  AND payment_status = 'pending'
  AND created_at < NOW() - INTERVAL '24 hours';

-- 2. Update time_slot booked_count (run hourly)
-- Recalculate from actual bookings

UPDATE time_slots ts
SET booked_count = (
  SELECT COUNT(*)
  FROM bookings b
  WHERE b.time_slot_id = ts.id
    AND b.booking_status IN ('pending', 'confirmed', 'completed')
);

-- 3. Archive old completed bookings (run monthly)
-- Move bookings older than 1 year to archive table

INSERT INTO bookings_archive
SELECT * FROM bookings
WHERE booking_status = 'completed'
  AND created_at < NOW() - INTERVAL '1 year';

DELETE FROM bookings
WHERE booking_status = 'completed'
  AND created_at < NOW() - INTERVAL '1 year';
```

---

## 📊 Performance Optimization

### Critical Indexes

```sql
-- Time slots - most queried table
CREATE INDEX idx_timeslots_date_service 
ON time_slots(booking_date, service_id);

CREATE INDEX idx_timeslots_availability 
ON time_slots(is_available, booked_count, max_concurrent_bookings);

-- Bookings - frequently joined
CREATE INDEX idx_bookings_timeslot 
ON bookings(time_slot_id);

CREATE INDEX idx_bookings_service 
ON bookings(service_id);

CREATE INDEX idx_bookings_customer_email 
ON bookings(customer_email);

CREATE INDEX idx_bookings_status 
ON bookings(booking_status, payment_status);

-- Services - category lookup
CREATE INDEX idx_services_category 
ON services(category_id);

CREATE INDEX idx_services_active 
ON services(is_active);
```

---

## 🎯 Key Takeaways for Collaborators

1. **Service Independence**: Setiap service punya time_slots terpisah
2. **No Overlap**: Booking service A tidak affect service B
3. **Concurrent Support**: `max_concurrent_bookings` control kapasitas
4. **Transaction Safety**: Database transaction untuk prevent double booking
5. **RLS Security**: Row-level policies protect user data
6. **State Machine**: Booking status flow well-defined
7. **Scalability**: Multi-month generation safe & efficient
8. **Analytics Ready**: Schema designed untuk reporting

---

**Last Updated:** February 7, 2026
**Database Version:** PostgreSQL 14+ (Supabase)
**Schema Version:** 1.0
