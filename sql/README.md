# SQL Migration Files - IA Garage CMS

## Overview
Folder `/sql/` contains all SQL migration files needed for Supabase database setup. Files are organized in execution order.

**Status:** ✅ All 4 migration steps consolidated in single location

---

## File Structure & Execution Order

| Step | File | Purpose | Status |
|------|------|---------|--------|
| 1️⃣ | `00_initial_schema.sql` | Create 7 core tables + sample data | Consolidated from `/src/db/supabase_migration.sql` |
| 2️⃣ | `01_rls_policies.sql` | Enable RLS + create security policies | Merged `/src/db/enable_public_rls.sql` + `rls_public_tables.sql` |
| 3️⃣ | `02_transactions_table.sql` | Payment transaction tracking table | Original `/sql/` file |
| 4️⃣ | `03_prevent_double_booking.sql` | Booking conflict prevention | Original `/sql/` file |

---

## Step-by-Step Execution Guide

### ⚠️ IMPORTANT: Execute in Order!
Run all 4 steps sequentially in Supabase SQL Editor. Each step depends on previous ones.

---

### 1️⃣ Step 1: Initial Schema (00_initial_schema.sql)

**What it creates:**
- 7 core tables: `categories`, `services`, `operating_hours`, `time_slots`, `bookings`, `promos`, `loyalty_cards`
- 8 performance indexes
- Sample data: 7 categories, ~30 services, operating hours, promotions

**How to run:**
1. Open [Supabase Dashboard](https://app.supabase.com) → Select your project
2. Go to **SQL Editor** → Click **"+ New Query"**
3. Copy entire content from `00_initial_schema.sql`
4. Click **"RUN"** button
5. Check "Results" panel for completion

**Success indicators:**
```
✅ 7 tables created
✅ 8 indexes created
✅ Sample data inserted
✅ No errors in results
```

**Verify execution:**
```sql
-- Check all tables exist
SELECT COUNT(*) as table_count FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('categories', 'services', 'operating_hours', 'time_slots', 'bookings', 'promos', 'loyalty_cards');
-- Expected: 7

-- Check sample data loaded
SELECT COUNT(*) as category_count FROM categories;  -- Expected: 7
SELECT COUNT(*) as service_count FROM services;     -- Expected: 30+
SELECT COUNT(*) as promo_count FROM promos;         -- Expected: 2
```

---

### 2️⃣ Step 2: RLS Policies (01_rls_policies.sql)

**What it creates:**
- Row Level Security enabled on all 7 tables
- `is_admin()` helper function to check user admin role
- 15+ security policies:
  - **SELECT policies**: `true` (public read access)
  - **INSERT policies**: `true` (public can create bookings)
  - **UPDATE/DELETE policies**: `is_admin()` (admin-only)

**How to run:**
1. Click **"+ New Query"** in SQL Editor
2. Copy entire content from `01_rls_policies.sql`
3. Click **"RUN"** button

**Success indicators:**
```
✅ RLS enabled on all 7 tables
✅ is_admin() function created
✅ 15+ policies created
✅ No errors
```

**Verify execution:**
```sql
-- Check RLS enabled
SELECT tablename, rls_enabled FROM information_schema.tables 
WHERE table_schema = 'public' 
AND tablename IN ('categories', 'services', 'bookings');
-- Expected: all should have rls_enabled = true

-- Count policies created
SELECT COUNT(*) as policy_count FROM pg_policies 
WHERE tablename IN ('categories', 'services', 'bookings', 'promos', 'time_slots', 'operating_hours', 'loyalty_cards');
-- Expected: 15+

-- Check is_admin function
SELECT routine_name FROM information_schema.routines 
WHERE routine_name = 'is_admin' AND routine_schema = 'public';
-- Expected: is_admin (one row)
```

**Note:** Error "function auth.uid() not found" is normal - only used at runtime when user is authenticated.

---

### 3️⃣ Step 3: Transactions Table (02_transactions_table.sql)

**What it creates:**
- `transactions` table for Midtrans payment tracking
- Columns: `id`, `booking_id`, `amount`, `method`, `status`, `created_at`, `updated_at`
- Foreign key relationship to bookings table
- RLS policies for secure access
- Indexes for query performance

**How to run:**
1. Click **"+ New Query"** in SQL Editor
2. Copy entire content from `02_transactions_table.sql`
3. Click **"RUN"** button

**Success indicators:**
```
✅ transactions table created
✅ Proper columns with correct types
✅ Foreign key constraint to bookings
✅ RLS policies configured
✅ No errors
```

**Verify execution:**
```sql
-- Check transactions table
SELECT column_name, data_type FROM information_schema.columns 
WHERE table_name = 'transactions' AND table_schema = 'public'
ORDER BY ordinal_position;
-- Expected columns: id, booking_id, amount, method, status, created_at, updated_at

-- Check foreign key exists
SELECT constraint_name FROM information_schema.table_constraints 
WHERE table_name = 'transactions' 
AND constraint_type = 'FOREIGN KEY';
-- Expected: foreign key to bookings table
```

---

### 4️⃣ Step 4: Double-Booking Prevention (03_prevent_double_booking.sql)

**What it creates:**
- UNIQUE constraint on `(service_id, time_slot_id, scheduled_date)` in bookings table
  - Prevents duplicate bookings for same service/slot/date
- RPC function `get_available_time_slots()` for real-time slot checking
- View `booked_slots` for monitoring booked time slots
- Triggers for automatic timestamp updates on bookings

**How to run:**
1. Click **"+ New Query"** in SQL Editor
2. Copy entire content from `03_prevent_double_booking.sql`
3. Click **"RUN"** button

**Success indicators:**
```
✅ UNIQUE constraint added
✅ get_available_time_slots() RPC function created
✅ booked_slots view created
✅ Booking triggers created
✅ No errors
```

**Verify execution:**
```sql
-- Check UNIQUE constraint exists
SELECT constraint_name FROM information_schema.table_constraints 
WHERE table_name = 'bookings' 
AND constraint_type = 'UNIQUE'
AND constraint_name LIKE '%service_id%';
-- Expected: one UNIQUE constraint on (service_id, time_slot_id, scheduled_date)

-- Check RPC function exists
SELECT routine_name FROM information_schema.routines 
WHERE routine_name = 'get_available_time_slots' 
AND routine_schema = 'public';
-- Expected: get_available_time_slots

-- Check view exists
SELECT table_name FROM information_schema.tables 
WHERE table_name = 'booked_slots' AND table_schema = 'public';
-- Expected: booked_slots

-- Check triggers
SELECT trigger_name FROM information_schema.triggers 
WHERE event_object_table = 'bookings' 
AND trigger_schema = 'public';
-- Expected: update_bookings_updated_at (or similar)
```

---

## Why Consolidation Matters

### Previous Structure (❌ Confusing):
Files split across 2 locations with overlapping/duplicate content:
```
/src/db/
  ├── supabase_migration.sql (245 lines) - core schema
  ├── enable_public_rls.sql (116 lines) - RLS setup v1
  ├── rls_public_tables.sql (126 lines) - RLS setup v2 (DUPLICATE!)
  └── user_roles_migration.sql - user role setup

/sql/
  ├── create_transactions_table.sql - payment table
  └── prevent_double_booking.sql - prevention logic
```

**Problems:**
- ❌ Unclear which files to run
- ❌ Duplicate/conflicting RLS policies in enable_public_rls.sql + rls_public_tables.sql
- ❌ No clear execution order
- ❌ Harder to maintain and version control
- ❌ Easy to miss steps or run in wrong order

### New Structure (✅ Clear):
Single location with 4 clearly-ordered steps:
```
/sql/
  ├── README.md (this file)
  ├── 00_initial_schema.sql
  ├── 01_rls_policies.sql
  ├── 02_transactions_table.sql
  └── 03_prevent_double_booking.sql
```

**Benefits:**
- ✅ Single source of truth
- ✅ Clear execution order via naming (00, 01, 02, 03)
- ✅ No duplication or conflicts
- ✅ Easy to deploy and maintain
- ✅ Simple version control

---

## Full Execution Example

```bash
# Execution in Supabase SQL Editor:

# Step 1: Copy 00_initial_schema.sql → Paste into SQL Editor → RUN
# Output: 7 tables created, 8 indexes, ~30 services inserted ✅

# Step 2: Copy 01_rls_policies.sql → Paste into SQL Editor → RUN
# Output: RLS enabled on all tables, is_admin() created, 15+ policies ✅

# Step 3: Copy 02_transactions_table.sql → Paste into SQL Editor → RUN
# Output: transactions table created with RLS policies ✅

# Step 4: Copy 03_prevent_double_booking.sql → Paste into SQL Editor → RUN
# Output: UNIQUE constraint, RPC function, view, triggers created ✅

# Database fully setup and ready! 🎉
```

---

## Troubleshooting

### ❌ Error: "relation already exists"
**Cause:** Re-running script that already executed  
**Solution:** All files have `IF NOT EXISTS` clauses, safe to re-run. Check Results panel for confirmation.

**If you need clean slate:**
```sql
-- Drop in reverse order (4→3→2→1)
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS time_slots CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS operating_hours CASCADE;
DROP TABLE IF EXISTS promos CASCADE;
DROP TABLE IF EXISTS loyalty_cards CASCADE;
DROP FUNCTION IF EXISTS is_admin() CASCADE;
```

### ❌ Error: "function is_admin() does not exist"
**Cause:** Step 2 not executed before Step 3-4  
**Solution:** Always run steps 1→2→3→4 in sequence. Step 2 creates the `is_admin()` function needed by later steps.

### ❌ Error: "foreign key constraint violation"
**Cause:** Step 3-4 run before Step 1  
**Solution:** Execute Step 1 first to create `bookings` and `services` tables.

### ❌ Error: "column does not exist" in Step 4
**Example:** "column scheduled_date does not exist"  
**Cause:** Bookings table doesn't have expected column  
**Solution:** Check actual bookings columns:
```sql
SELECT column_name FROM information_schema.columns 
WHERE table_name = 'bookings' AND table_schema = 'public'
ORDER BY ordinal_position;
```
Update constraint in `03_prevent_double_booking.sql` to match actual columns.

### ❌ Queries returning 0 rows despite data existing
**Symptom:** `SELECT * FROM bookings;` returns empty  
**Cause:** RLS policies too restrictive  
**Solution:** Verify policies allow public SELECT:
```sql
SELECT policy_name, cmd, qual FROM pg_policies 
WHERE tablename = 'bookings';
```
Should see SELECT policies with `USING (true)` or similar permissive conditions.

### ❌ Double-booking prevention not working
**Symptom:** Can book same slot twice  
**Cause:** Step 4 incomplete or constraint failed to create  
**Solution:** Verify constraint exists:
```sql
SELECT constraint_name, constraint_definition FROM information_schema.table_constraints 
WHERE table_name = 'bookings' AND constraint_type = 'UNIQUE';
```

---

## After Successful Migration

### 1️⃣ Frontend Integration
Your app already has these functions in `src/lib/carwashApi.ts`:
- `getAvailableTimeSlots(serviceId, date)` - Uses `get_available_time_slots()` RPC
- `adminGetAllBookings()` - List all bookings
- `adminUpdateBookingStatus(bookingId, status)` - Update booking status
- `adminGetAllTransactions()` - List all payments

### 2️⃣ Test Admin Dashboard
Access [/dashboard-admin](http://localhost:5173/dashboard-admin) to verify:
- ✅ Booking Management tab shows all bookings
- ✅ Payment Management tab shows all transactions
- ✅ Service Management tab allows CRUD operations
- ✅ Status editing works

### 3️⃣ Test Double-Booking Prevention
1. Book a service for 10:00-10:30 AM on Jan 15
2. Try booking same service for 10:00-10:30 AM on Jan 15 again
3. Should get error at both:
   - **App level** (frontend validation via getAvailableTimeSlots)
   - **Database level** (UNIQUE constraint violation)

### 4️⃣ Optional: Archive Legacy Files
Once verified everything works, can remove legacy files:
- `/src/db/supabase_migration.sql`
- `/src/db/enable_public_rls.sql`
- `/src/db/rls_public_tables.sql`
- `/src/db/user_roles_migration.sql`

**Why:** `/sql/` is now single source of truth for all database migrations.

---

## Summary

✅ **All migrations consolidated** → Execute 4 steps in order  
✅ **Clear organization** → 00_*, 01_*, 02_*, 03_* prefix naming  
✅ **Single source of truth** → All in `/sql/` folder  
✅ **Full documentation** → This README covers all 4 steps  
✅ **Production ready** → Same files used for Vercel/production deployment
