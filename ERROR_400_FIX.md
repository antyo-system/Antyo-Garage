# Fix untuk Error 400 - Time Slots & Operating Hours

## Masalah
```
Failed to load resource: the server responded with a status of 400 ()
```

Terjadi pada:
- `operating_hours?select=open_time%2Cclose_time&day_of_week=eq.null`
- `time_slots?columns=...` (multiple requests)

## Root Cause
**RLS Policies belum dijalankan di Supabase.**

Kalian baru commit perubahan RLS di:
- `sql/01_rls_policies.sql` → ubah time_slots dari PUBLIC INSERT menjadi ADMIN ONLY
- `sql/06_optimization_rls_policies.sql` → sama

Tapi **migrations belum dijalankan di database Supabase**.

## Solusi

### Step 1: Jalankan Migrations 01 & 06 di Supabase

1. Buka **Supabase Dashboard** → SQL Editor
2. Copy-paste seluruh isi file `sql/01_rls_policies.sql`
3. Jalankan (klik Run / Ctrl+Enter)
4. Tunggu sampai selesai, tidak ada error 4. Ulangi untuk `sql/06_optimization_rls_policies.sql`

### Step 2: Verify RLS Policies

Buka SQL Editor, jalankan query ini untuk verify:

```sql
-- Check RLS status
SELECT tablename, rowsecurity FROM pg_tables 
WHERE tablename IN ('time_slots', 'operating_hours', 'bookings');

-- Check policies
SELECT schemaname, tablename, policyname FROM pg_policies 
WHERE tablename IN ('time_slots', 'operating_hours', 'bookings')
ORDER BY tablename;
```

**Expected output:**
- semua tabel punya `rowsecurity = true`
- ada 2+ policies per table (Public read, Admin write, etc)

### Step 3: Clear Browser Cache & Reload

1. Clear application cache: `DevTools > Application > Clear site data`
2. Refresh browser (Ctrl+R atau Cmd+R)
3. Coba akses admin dashboard / booking form lagi

## Alternatif: Reset RLS Completely

Kalau masih error, jalankan ini di SQL Editor untuk reset full RLS:

```sql
-- Disable RLS temporarily
ALTER TABLE public.time_slots DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.operating_hours DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings DISABLE ROW LEVEL SECURITY;

-- Kemudian jalankan ulang sql/01_rls_policies.sql dan sql/06_optimization_rls_policies.sql
```

## Testing

Setelah RLS aktif, test di browser console:

```javascript
// Test fetch time_slots
const response = await fetch('https://YOUR_PROJECT.supabase.co/rest/v1/time_slots?select=*&limit=1', {
  headers: { 'apikey': 'YOUR_ANON_KEY' }
})
console.log(response.status) // Should be 200, not 400
```

## Catatan Penting

- **RLS hanya pada public/anon key** → admin perlu masuk dengan user yang is_admin=true
- **time_slots sekarang ADMIN ONLY** → user biasa tidak bisa insert (hanya read + booking via bookings table)
- **Operating hours perlu public read** untuk fetch jam operasional carwash
