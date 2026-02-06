# Solusi: Duplicate RLS Policy Error

## Problem
```
ERROR: 42710: policy "Users read own transactions" for table "transactions" already exists
```

## Penyebab
- SQL migration sudah dijalankan sebelumnya tapi tidak sempurna
- Beberapa policies sudah ada di Supabase

## Solusi: 2 Pilihan

### ✅ Pilihan 1: Jalankan SQL yang sudah diperbaiki (Recommended)

File sudah di-update: `sql/06_optimization_rls_policies.sql`

**Perubahan yang dilakukan:**
- ✅ Dipindahkan `ALTER TABLE ENABLE ROW LEVEL SECURITY` sebelum DROP POLICY
- ✅ Ditambahkan DROP untuk semua possible policy name variations
- ✅ Sekarang idempotent (aman untuk run berkali-kali)

**Langkah:**
1. Buka Supabase SQL Editor
2. Copy seluruh isi file: `sql/06_optimization_rls_policies.sql`
3. Paste di SQL Editor
4. Klik **Run** (tidak akan error sekarang)

---

### ⚠️ Pilihan 2: Cleanup manual (jika Pilihan 1 gagal)

Jalankan query ini dulu untuk bersihkan semua policies:

```sql
-- Drop ALL policies dari TRANSACTIONS
DROP POLICY IF EXISTS "Public read transactions" ON transactions;
DROP POLICY IF EXISTS "Public create transactions" ON transactions;
DROP POLICY IF EXISTS "Admin update transactions" ON transactions;
DROP POLICY IF EXISTS "Admin delete transactions" ON transactions;
DROP POLICY IF EXISTS "Users read own transactions" ON transactions;
DROP POLICY IF EXISTS "Users create transactions" ON transactions;

-- Drop ALL policies dari BOOKINGS
DROP POLICY IF EXISTS "Public read bookings" ON bookings;
DROP POLICY IF EXISTS "Public create bookings" ON bookings;
DROP POLICY IF EXISTS "Admin update bookings" ON bookings;
DROP POLICY IF EXISTS "Admin delete bookings" ON bookings;

-- Drop ALL policies dari SERVICES
DROP POLICY IF EXISTS "Public read services" ON services;
DROP POLICY IF EXISTS "Admin write services" ON services;

-- Drop ALL policies dari CATEGORIES
DROP POLICY IF EXISTS "Public read categories" ON categories;
DROP POLICY IF EXISTS "Admin write categories" ON categories;

-- Drop ALL policies dari TIME_SLOTS
DROP POLICY IF EXISTS "Public read time_slots" ON time_slots;
DROP POLICY IF EXISTS "Public insert time_slots" ON time_slots;
DROP POLICY IF EXISTS "Admin write time_slots" ON time_slots;

-- Drop ALL policies dari OPERATING_HOURS
DROP POLICY IF EXISTS "Public read operating_hours" ON operating_hours;
DROP POLICY IF EXISTS "Admin write operating_hours" ON operating_hours;

-- Drop ALL policies dari PROMOS
DROP POLICY IF EXISTS "Public read promos" ON promos;
DROP POLICY IF EXISTS "Admin write promos" ON promos;

-- Drop ALL policies dari LOYALTY_CARDS
DROP POLICY IF EXISTS "Public read loyalty_cards" ON loyalty_cards;
DROP POLICY IF EXISTS "Public create loyalty_cards" ON loyalty_cards;
DROP POLICY IF EXISTS "Public update loyalty_cards" ON loyalty_cards;
```

Setelah itu, jalankan file `sql/06_optimization_rls_policies.sql` lagi.

---

## Verifikasi

Setelah berhasil run migration, verifikasi dengan query ini:

```sql
-- Check RLS status
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename IN ('time_slots', 'bookings', 'services', 'operating_hours', 'categories', 'transactions', 'promos', 'loyalty_cards')
ORDER BY tablename;

-- Check policies
SELECT tablename, policyname, cmd FROM pg_policies 
WHERE tablename IN ('time_slots', 'bookings', 'services', 'operating_hours', 'categories', 'transactions', 'promos', 'loyalty_cards')
ORDER BY tablename, policyname;
```

Harusnya:
- ✅ All tables: `rowsecurity = true`
- ✅ Semua policies listed (2-4 policies per table)

---

## Next Steps

Setelah RLS migration berhasil:
1. Refresh browser (Ctrl+R)
2. Test booking form - harusnya tidak ada 400 error lagi
3. Test admin dashboard - time slots generation harus work

💡 **Catatan**: Jika masih ada error, pastikan user Anda memiliki `role = 'admin'` di table `user_profiles`
