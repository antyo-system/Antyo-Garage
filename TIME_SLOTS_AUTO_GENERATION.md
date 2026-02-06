# Time Slots - Auto Generation Control

## Masalah
Setelah delete time_slots, data muncul lagi karena sistem auto-generate slots setiap kali user buka booking page dan tidak menemukan slots untuk tanggal/service tersebut.

## Solusi
Gunakan environment variable `VITE_AUTO_GENERATE_SLOTS` untuk temporary disable auto-generation saat cleanup.

## Cara Menggunakan

### 1. Disable Auto-Generation (Saat Cleanup)
Tambahkan ke file `.env.local`:
```env
VITE_AUTO_GENERATE_SLOTS=false
```

### 2. Delete Time Slots
Jalankan di Supabase SQL Editor:
```sql
DELETE FROM time_slots;
```

### 3. Enable Kembali (Setelah Setup Selesai)
Hapus atau ubah variable:
```env
VITE_AUTO_GENERATE_SLOTS=true
```
Atau delete line tersebut (default: enabled)

## Files Yang Diubah
- `src/lib/api/timeSlots.ts` - Added env check di `getAvailableTimeSlots()`
- `src/lib/carwashApi.ts` - Added env check di `getAvailableTimeSlots()`

## Urutan Cleanup Total

1. **Update .env.local:**
   ```env
   VITE_AUTO_GENERATE_SLOTS=false
   ```

2. **Di Supabase SQL Editor, run in order:**
   ```sql
   -- Step 1: Delete duplicate operating_hours
   DELETE FROM operating_hours WHERE day_of_week IS NOT NULL;
   DELETE FROM operating_hours 
   WHERE day_of_week IS NULL 
   AND id NOT IN (
     SELECT id FROM operating_hours 
     WHERE day_of_week IS NULL 
     ORDER BY created_at ASC 
     LIMIT 1
   );
   
   -- Step 2: Delete all time_slots
   DELETE FROM time_slots;
   
   -- Step 3: Run RLS policies
   -- [Copy seluruh 06_optimization_rls_policies.sql]
   ```

3. **Restart frontend:**
   ```bash
   npm run dev
   ```

4. **Test booking:**
   - Buka booking page
   - Select service + date
   - System akan generate fresh slots dengan format correct

5. **Re-enable auto-generation:**
   - Remove line `VITE_AUTO_GENERATE_SLOTS=false` dari `.env.local`
   - Atau ubah ke `VITE_AUTO_AUTO_GENERATE_SLOTS=true`
