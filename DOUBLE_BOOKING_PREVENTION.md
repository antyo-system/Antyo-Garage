# Setup Prevent Double Booking di Supabase

## Overview
Sistem sekarang sudah ditambahkan dengan prevent double booking mechanism. User tidak bisa booking waktu yang sama untuk service yang sama.

## Langkah Setup di Supabase

### 1. Login ke Supabase Dashboard
- Buka https://app.supabase.com
- Pilih project Anda (IA Garage)
- Klik **SQL Editor** di sidebar

### 2. Run SQL Migration Script

Copy-paste seluruh isi file `sql/prevent_double_booking.sql` ke SQL Editor dan klik **RUN**.

Ini akan membuat:
- ✅ **UNIQUE CONSTRAINT** - Prevent 2 booking di waktu yang sama
- ✅ **INDEXES** - Faster queries untuk check booked slots
- ✅ **DATABASE FUNCTION** - `get_available_time_slots()` untuk cek slot available
- ✅ **TRIGGER** - Auto update timestamps saat booking status berubah
- ✅ **VIEW** - `booked_slots` untuk lihat semua slot yang sudah dibooking
- ✅ **RLS POLICIES** - Security untuk akses booking data

### 3. Verify Database Changes

Setelah run script, verify di Supabase:

**A. Check UNIQUE CONSTRAINT:**
```sql
SELECT * FROM information_schema.table_constraints 
WHERE table_name = 'bookings' AND constraint_type = 'UNIQUE';
```

**B. Check DATABASE FUNCTION:**
```sql
SELECT proname FROM pg_proc WHERE proname = 'get_available_time_slots';
```

**C. Check VIEW:**
```sql
SELECT * FROM booked_slots LIMIT 1;
```

---

## Cara Kerja Sistem

### **Flow Prevention Double Booking:**

```
User Booking Timeline:
1. User pilih layanan → `getServiceById()`
2. User pilih tanggal → Sistem load available slots
3. System Query:
   a. Ambil semua time_slots untuk service itu
   b. Cek bookings yang sudah ada (status != cancelled)
   c. Filter slots yang belum dipesan
   d. Tampilkan hanya available slots ke user
4. User pilih slot & submit booking
5. Database auto-check via UNIQUE CONSTRAINT
   - Jika slot sudah ada booking → INSERT FAIL
   - User dapat error "Slot sudah dipesan, pilih slot lain"
```

### **Database Logic:**

**Slot dianggap AVAILABLE jika:**
```
NOT EXISTS (
  SELECT 1 FROM bookings
  WHERE service_id = '...'
  AND time_slot_id = '...'
  AND scheduled_date = '...'
  AND status != 'cancelled'  ← Cancelled bookings tidak block slot
)
```

**Slot menjadi UNAVAILABLE saat:**
- ✅ Booking dibuat dengan status `pending` atau `confirmed`
- ❌ Saat booking di-cancel, slot otomatis available lagi

---

## Testing Prevent Double Booking

### **Test Case 1: Prevent Duplicate Booking**

1. Customer A booking:
   - Service: "Cuci Standar"
   - Tanggal: 2025-02-15
   - Jam: 10:00-11:00

2. Customer B mencoba booking **slot yang SAMA**:
   - Expected: ❌ **Error** - "Time slot sudah dipesan!"
   - Actual Error dari DB: `UNIQUE constraint violation on (service_id, time_slot_id, scheduled_date)`

3. Customer B booking **slot BERBEDA**:
   - Expected: ✅ **Success**

### **Test Case 2: Cancel Booking & Rebook**

1. Customer A booking jam 10:00
2. Customer A cancel booking
3. Customer B booking jam 10:00 **yang sama**:
   - Expected: ✅ **Success** (slot available lagi)

---

## API Changes

### **getAvailableTimeSlots() Function**

**Before (tanpa prevention):**
```typescript
// Hanya ambil slots yang is_available flag = true
// Tidak cek actual bookings
```

**After (dengan prevention):**
```typescript
// 1. Ambil semua time_slots untuk service
// 2. Query bookings untuk tanggal & service (excluding cancelled)
// 3. Mark slots sebagai is_available = false jika ada booking
// 4. Return slots dengan real-time availability status
```

**Usage:**
```typescript
const slots = await getAvailableTimeSlots('2025-02-15', 'service-uuid');
// Return: [
//   { id: '...', time_start: '10:00', is_available: false },  ← Sudah dibooking
//   { id: '...', time_start: '11:00', is_available: true  },  ← Available
//   { id: '...', time_start: '12:00', is_available: true  }
// ]
```

---

## Monitoring Double Booking

### **Check Booked Slots:**
```sql
SELECT * FROM booked_slots 
WHERE service_id = 'SERVICE-ID-HERE'
ORDER BY scheduled_date, time_start;
```

### **Check Double Booking Attempts (failed):**
```sql
-- Cek error logs jika ada
SELECT * FROM bookings 
WHERE status = 'failed' OR created_at > NOW() - INTERVAL '1 hour';
```

### **Admin Dashboard:**
Di CMS Admin → **Booking Management**, semua booked slots sudah tertampil. Admin bisa lihat:
- ✅ Service name
- ✅ Customer info
- ✅ Booking date & time slot
- ✅ Booking status
- ✅ Payment status (dari transaction)

---

## Troubleshooting

### **Problem: "Slot tidak ada di dropdown"**
- ✅ Normal - slot yang sudah dibooking tidak tampil
- ✅ Customer harus pilih slot lain

### **Problem: "Script di prevent_double_booking.sql error"**
- Check: Apakah tables `bookings` dan `time_slots` sudah ada?
- Fix: Run `sql/supabase_migration.sql` terlebih dahulu

### **Problem: "RPC function tidak working"**
- Check: Apakah `get_available_time_slots()` function sudah dibuat?
- Run: Query berikut di SQL Editor:
```sql
SELECT proname FROM pg_proc WHERE proname = 'get_available_time_slots';
```
- Jika kosong, run `prevent_double_booking.sql` lagi

---

## Next Steps (Optional)

1. **Add Booking Confirmation Email** - Kirim email ke customer saat booking confirmed
2. **Add Cancellation Policy** - Set deadline untuk cancel booking
3. **Add Waiting List** - Jika slot full, customer bisa join waiting list
4. **Add Auto-Release** - Auto cancel pending bookings yang tidak bayar dalam X jam

---

## Resources

- 📄 SQL Script: `/sql/prevent_double_booking.sql`
- 📝 API Updates: `/src/lib/carwashApi.ts` → `getAvailableTimeSlots()`
- 🎨 Admin UI: `/src/components/admin/BookingManagement.tsx`
- 🗄️ Database: Supabase Project

---

**Status:** ✅ Ready to Deploy  
**Last Updated:** Feb 5, 2026
