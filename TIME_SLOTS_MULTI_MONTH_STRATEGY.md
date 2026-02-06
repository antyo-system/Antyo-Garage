_# Time Slots Architecture - Multi-Month Generation Strategy

## Overview

IA Garage menggunakan strategi **"Keep All + Skip Existing"** untuk mengelola time slots di multiple bulan.

## Arsitektur

```
Time Slots Database
├── Non-destructive growth (tidak ada delete)
├── Monthly generation safe (prevent duplikat)
└── Booking history preserved (user data aman)
```

## Cara Kerja

### 1. Monthly Generation Logic

Setiap kali admin klik "Generate 1 Bulan":

```typescript
for (const service of services) {
  // Check apakah sudah ada untuk date + service
  const existing = supabase
    .from('time_slots')
    .eq('booking_date', dateStr)
    .eq('service_id', service.id)
    .select()
  
  // Skip jika sudah ada
  if (existing && existing.length > 0) continue
  
  // Buat baru jika belum ada
  supabase.from('time_slots').insert(slots)
}
```

### 2. Skenario Penggunaan

**Feb 7, 2026:**
- Admin: "Generate Bulan Februari"
- Hasil: 19,488 slots dibuat untuk Feb 1-28
- DB: Total ~19k rows

**Mar 1, 2026:**
- Admin: "Generate Bulan Maret"
- Check: Feb sudah ada → skip semua
- Action: Hanya buat Maret (24 slots × 29 services × 31 days = ~19.5k baru)
- DB: Total ~39k rows

**Apr 1, 2026:**
- Admin: "Generate Bulan April"
- Check: Feb & Mar sudah ada → skip semua
- Action: Hanya buat April
- DB: Total ~58k rows (terus bertambah)

### 3. Database Growth

| Bulan | Cumulative Rows | Storage (Est) |
|-------|-----------------|---------------|
| Feb (28 days) | ~19,488 | ~1.9 MB |
| Mar (+31 days) | ~38,949 | ~3.8 MB |
| Apr (+30 days) | ~57,959 | ~5.7 MB |
| **Per Tahun** | **~237,900** | **~23 MB** |

**Kapasitas Free Tier:** 500 MB = **~21 tahun** ✅

### 4. Keamanan Data

#### Booking History
- ✅ Preserved selamanya
- ✅ Tidak terpengaruh generate bulan baru
- ✅ User bisa lihat booking lama

#### User Points/Loyalty
- ✅ Stored di tabel terpisah (loyalty_cards)
- ✅ Independent dari time_slots
- ✅ Aman saat time_slots bertambah

#### Foreign Keys
- ✅ `bookings.time_slot_id` FK tetap valid
- ✅ Tidak ada cascading delete
- ✅ Integritas data terjaga

## Best Practices

### Do ✅

1. **Generate bulanan konsisten**
   - Setiap awal bulan, generate bulan depan
   - Minimal 1 minggu sebelum bulan mulai

2. **Monitor database**
   - Cek storage setiap kuartal
   - Upgrade ke Pro tier saat >75%

3. **Keep historical data**
   - Jangan pernah delete time_slots
   - Useful untuk analytics & reporting

### Don't ❌

1. **Tidak perlu reset**
   - `TRUNCATE TABLE time_slots` sudah tidak diperlukan
   - Hanya jalankan kalo ada error spesifik

2. **Tidak perlu soft-delete**
   - Keep All strategy sudah cukup
   - Complexity tidak perlu

3. **Tidak perlu archive**
   - Database cukup besar, migrasi bukan prioritas

## Implementation

### File yang menghandle:

- **src/lib/api/timeSlots.ts** - Line 260-269: Skip existing logic
- **src/lib/carwashApi.ts** - Line 905-914: Duplicate logic
- **src/components/admin/TimeSlotManagement.tsx** - Generate button UI

### Cara menggunakan:

1. Buka Dashboard Admin
2. Klik tab **"Manajemen Time Slots"**
3. Klik tombol **"Generate 1 Bulan Penuh"**
4. Tunggu proses selesai
5. Lihat detail per tanggal (expand "Lihat detail per tanggal")

## Monitoring

### SQL untuk check:

```sql
-- Count slots per bulan
SELECT 
  DATE_TRUNC('month', booking_date::date) as bulan,
  COUNT(*) as jumlah_slot
FROM time_slots
GROUP BY DATE_TRUNC('month', booking_date::date)
ORDER BY bulan DESC;

-- Check duplikasi (should be 0)
SELECT 
  booking_date, 
  service_id, 
  COUNT(*) as count
FROM time_slots
GROUP BY booking_date, service_id
HAVING COUNT(*) > 1;
```

## Conclusion

**Opsi 1 (Keep All)** sudah fully implemented dan safe untuk production. Tidak perlu khawatir tentang:
- Data loss ❌
- Duplikasi ❌  
- Storage penuh (untuk ~21 tahun) ❌
- Booking history ❌
- User points ❌

**Just generate monthly dan forget about cleanup!** 🎯
