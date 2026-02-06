# Action Items untuk Mengatasi Error 400

## ⚠️ Masalah Saat Ini
User mengalami error **HTTP 400 Bad Request** saat mengakses:
- Time slots data
- Operating hours
- Booking list

## 🔍 Root Cause
**RLS (Row Level Security) policies belum dijalankan di Supabase database.**

Kode SQL sudah dibuat dalam:
- ✅ `sql/01_rls_policies.sql` 
- ✅ `sql/06_optimization_rls_policies.sql`

Tapi belum di-**execute** di Supabase.

## ✅ Checklist Perbaikan

### Phase 1: Run RLS Migrations di Supabase (5 menit)

**Step 1.1: Buka Supabase SQL Editor**
- [ ] Login ke https://app.supabase.io
- [ ] Pilih project "ia-Garage"
- [ ] Klik **SQL Editor** (di sidebar kiri)

**Step 1.2: Jalankan File 01**
- [ ] Buka file lokal: `sql/01_rls_policies.sql`
- [ ] Copy seluruh isinya
- [ ] Paste ke Supabase SQL Editor
- [ ] Klik tombol **Run** atau tekan `Ctrl+Enter`
- [ ] Tunggu sampai selesai (no errors)
- [ ] Check results: harusnya ada output `CREATE POLICY` berulang

**Step 1.3: Jalankan File 06**
- [ ] Clear SQL Editor (Select All → Delete)
- [ ] Buka file lokal: `sql/06_optimization_rls_policies.sql`
- [ ] Copy seluruh isinya
- [ ] Paste ke Supabase SQL Editor
- [ ] Klik **Run**
- [ ] Tunggu selesai (no errors)

**Step 1.4: Verifikasi RLS Aktif**
- [ ] Paste query ini di SQL Editor:
```sql
SELECT tablename, rowsecurity FROM pg_tables 
WHERE tablename IN ('time_slots', 'operating_hours', 'bookings', 'services', 'categories')
ORDER BY tablename;
```
- [ ] Run query
- [ ] **Expected result**: Semua baris punya `rowsecurity = true`
- [ ] Jika ada `false`, berarti RLS belum aktif (ulangi langkah 1.2-1.3)

### Phase 2: Clear Cache & Test (2 menit)

**Step 2.1: Clear Browser Cache**
- [ ] Buka DevTools: `F12` atau `Ctrl+Shift+I`
- [ ] Pergi ke tab **Application**
- [ ] Klik **Clear site data** (atau clear cache untuk domain)
- [ ] Konfirmasi (Delete)

**Step 2.2: Reload Application**
- [ ] Tutup DevTools
- [ ] Refresh browser: `Ctrl+R` atau `Cmd+R`
- [ ] Tunggu sampai page fully load

**Step 2.3: Test Functionality**
- [ ] Buka halaman **Booking** (user side)
  - [ ] Pilih service
  - [ ] Pilih tanggal (harus lihat available slots, tidak 400 error)
  - [ ] Pilih jam
  - [ ] Proses booking sample

- [ ] Buka halaman **Admin Dashboard > Slots** (admin side)
  - [ ] Klik "Generate 1 Bulan Penuh"
  - [ ] Monitor progress (tidak 400 error)
  - [ ] Lihat hasil slots yang di-generate

### Phase 3: Troubleshooting (kalau masih error)

**Opsi A: Reset RLS Full Reset**
```sql
-- Run di Supabase SQL Editor
-- Disable RLS dulu sementara
ALTER TABLE public.time_slots DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.operating_hours DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.services DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories DISABLE ROW LEVEL SECURITY;
```

Kemudian:
- [ ] Jalankan lagi `sql/01_rls_policies.sql`
- [ ] Jalankan lagi `sql/06_optimization_rls_policies.sql`

**Opsi B: Check RLS Policies Detail**
```sql
-- List all policies
SELECT schemaname, tablename, policyname FROM pg_policies 
WHERE tablename IN ('time_slots', 'operating_hours', 'bookings')
ORDER BY tablename, policyname;
```

Expected policies untuk `time_slots`:
- [ ] "Public read time_slots"
- [ ] "Admin write time_slots"

**Opsi C: Check Auth Role**
Admin user perlu punya `role = 'admin'` di `user_profiles` table:
```sql
SELECT id, role FROM public.user_profiles WHERE id = auth.uid();
```

Jika hasilnya kosong atau `role != 'admin'`:
```sql
UPDATE public.user_profiles SET role = 'admin' WHERE id = 'YOUR_USER_ID';
```

## 📞 Support

Jika masih error setelah steps di atas:
1. Screenshot error message lengkap
2. Buka DevTools > Network tab
3. Cari request yang error 400
4. Copy URL dan response body
5. Contact developer dengan info tersebut

## 📋 Final Checklist

- [ ] RLS policies sudah di-run di Supabase
- [ ] Verify query menunjukkan `rowsecurity = true`
- [ ] Browser cache sudah di-clear
- [ ] Booking form tidak menampilkan 400 error
- [ ] Admin dashboard slots berfungsi normal
- [ ] Walk-in booking form jalan lancar
- [ ] Semua CRUD admin operations bekerja

**Estimated Time**: 10-15 menit

---

**Status**: Refactoring selesai ✅ | Menunggu RLS migration di Supabase ⏳
