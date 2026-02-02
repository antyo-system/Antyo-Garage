# 🚀 Setup Supabase untuk IA Garage Carwash

## 📋 Daftar Isi
1. [Pendahuluan](#pendahuluan)
2. [Prasyarat](#prasyarat)
3. [Setup Supabase](#setup-supabase)
4. [Setup Projekt Lokal](#setup-projekt-lokal)
5. [Verifikasi Koneksi](#verifikasi-koneksi)
6. [Dokumentasi API](#dokumentasi-api)
7. [Troubleshooting](#troubleshooting)

---

## 📝 Pendahuluan

Dokumentasi ini menjelaskan cara setup Supabase untuk backend IA Garage Carwash. Semua data services, bookings, dan time slots akan disimpan di Supabase.

**Tech Stack:**
- Database: PostgreSQL (Supabase)
- ORM: @supabase/supabase-js
- Authentication: Supabase Auth (optional)

---

## ✅ Prasyarat

- ✅ Akun Supabase (gratis di https://supabase.com)
- ✅ Node.js v16+
- ✅ npm atau yarn
- ✅ Git

---

## 🔧 Setup Supabase

### Step 1: Buat Project Supabase

1. Pergi ke https://app.supabase.com
2. Klik **"New Project"**
3. Isi data:
   - **Name**: `ia-garage-carwash`
   - **Database Password**: Simpan password ini aman ✅
   - **Region**: Singapore (paling dekat Asia)
4. Tunggu project dibuat (~ 2 menit)

### Step 2: Jalankan Migration SQL

1. Masuk ke project Anda di Supabase
2. Pergi ke **SQL Editor** (di sidebar kiri)
3. Klik **"New Query"**
4. Copy-paste seluruh isi file `/src/db/supabase_migration.sql` ke SQL editor
5. Klik **"Run"** atau tekan `Ctrl + Enter`
6. Tunggu semua query berhasil executed ✅

**Hasil yang diharapkan:**
```
✓ Created tables (categories, services, operating_hours, time_slots, bookings, promos, loyalty_cards)
✓ Created indexes
✓ Inserted initial data (semua layanan sudah terisi)
```

### Step 3: Dapatkan API Keys

1. Pergi ke **Settings** → **API** (di sidebar)
2. Copy 2 keys berikut:
   - **Project URL**: Ini adalah `VITE_SUPABASE_URL`
   - **anon public**: Ini adalah `VITE_SUPABASE_ANON_KEY`
3. Simpan di tempat aman 🔐

---

## 🏠 Setup Project Lokal

### Step 1: Install Dependencies

```bash
cd "c:\materi kuliah\materi kuliah AI\project website\website rekomendasi tempat\ia garage carwash"

# Install Supabase client
npm install @supabase/supabase-js
```

### Step 2: Setup Environment Variables

1. Buat file `.env` di root project:
```bash
cp .env.example .env
```

2. Edit `.env` dan isi dengan keys Anda:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**⚠️ PENTING:**
- Jangan share `.env` file ke GitHub
- File `.env` sudah ada di `.gitignore`
- Hanya `.env.example` yang di-commit

### Step 3: Run Dev Server

```bash
npm run dev
```

Dev server akan run di `http://localhost:5173`

---

## ✔️ Verifikasi Koneksi

### Cek 1: Test API Connection

Buka browser console (`F12` → **Console tab**) dan jalankan:

```javascript
// Test import API
import * as api from './src/lib/carwashApi.ts'

// Test fetch categories
const categories = await api.getCategories()
console.log('Categories:', categories)
```

**Expected output:**
```javascript
Categories: [
  { id: 'xxx', name: 'Carwash + Fogging', ... },
  { id: 'yyy', name: 'Paket Add-On', ... },
  ...
]
```

### Cek 2: Lihat Data di Supabase

1. Buka Supabase Dashboard
2. Pergi ke **Table Editor**
3. Pilih table `services` → Lihat semua layanan Anda ✅
4. Pilih table `categories` → Lihat semua kategori ✅

---

## 📚 Dokumentasi API

### getCategories()
Fetch semua kategori layanan

```typescript
import { getCategories } from '@/lib/carwashApi'

const categories = await getCategories()
// Returns: [{id, name, description, display_order}, ...]
```

### getServices()
Fetch semua layanan aktif

```typescript
import { getServices } from '@/lib/carwashApi'

const services = await getServices()
// Returns: [{id, category_id, name, price, duration_minutes, ...}, ...]
```

### getServicesByCategory(categoryId)
Fetch layanan berdasarkan kategori

```typescript
import { getServicesByCategory } from '@/lib/carwashApi'

const services = await getServicesByCategory('carwash')
// Returns: Services hanya dari kategori carwash
```

### getAvailableTimeSlots(bookingDate, serviceId?)
Fetch slot waktu tersedia untuk tanggal tertentu

```typescript
import { getAvailableTimeSlots } from '@/lib/carwashApi'

const slots = await getAvailableTimeSlots('2026-02-10', 'carwash_small_medium')
// Returns: [{id, time_start, time_end, is_available}, ...]
```

### createBooking(bookingData)
Buat booking baru

```typescript
import { createBooking } from '@/lib/carwashApi'

const booking = await createBooking({
  service_id: 'carwash_small_medium',
  time_slot_id: 'slot_123',
  customer_name: 'John Doe',
  customer_phone: '081234567890',
  customer_email: 'john@example.com',
  vehicle_plate: 'B 1234 ABC',
  payment_method: 'transfer',
  total_price: 50000
})

console.log(`Booking code: ${booking.booking_code}`)
// Returns: Booking object dengan booking_code yang unik
```

### getOperatingHours()
Dapatkan jam operasional

```typescript
import { getOperatingHours } from '@/lib/carwashApi'

const hours = await getOperatingHours()
// Returns: {open_time: '08:00', close_time: '22:00', ...}
```

### updateOperatingHours(hours)
Update jam operasional

```typescript
import { updateOperatingHours } from '@/lib/carwashApi'

await updateOperatingHours({
  open_time: '08:00',
  close_time: '23:00' // Ubah tutup jadi jam 11 malam
})
```

### getActivePromos()
Dapatkan semua promo aktif

```typescript
import { getActivePromos } from '@/lib/carwashApi'

const promos = await getActivePromos()
// Returns: [{id, name, type, discount_type, ...}, ...]
```

---

## 📊 Data Structure Reference

### Services Table
```
id: UUID
category_id: FK to categories
name: string
description: text
price: integer (Rupiah)
duration_minutes: integer
vehicle_type: 'mobil' | 'motor'
size: string (small, medium, large, dll)
is_active: boolean
```

### Bookings Table
```
id: UUID
booking_code: string (unique)
service_id: FK to services
time_slot_id: FK to time_slots
customer_name: string
customer_phone: string
customer_email: string
vehicle_plate: string
payment_method: 'transfer' | 'cash' | 'ewallet'
payment_status: 'pending' | 'paid' | 'cancelled'
booking_status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
total_price: integer
```

### Time Slots Table
```
id: UUID
booking_date: date
time_start: time
time_end: time
service_id: FK to services
is_available: boolean
current_bookings: integer
```

---

## 🐛 Troubleshooting

### Error: "Cannot find module '@supabase/supabase-js'"
**Solusi:**
```bash
npm install @supabase/supabase-js
npm run dev
```

### Error: "Missing Supabase environment variables"
**Solusi:**
1. Cek file `.env` ada dan tidak kosong
2. Pastikan format benar:
   ```
   VITE_SUPABASE_URL=https://...
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
3. Restart dev server (`npm run dev`)

### Connection Timeout / Network Error
**Solusi:**
1. Cek internet connection
2. Verifikasi Supabase project status (di dashboard)
3. Pastikan region yang dipilih benar
4. Cek apakah Supabase sedang maintenance (jarang terjadi)

### Data tidak muncul di aplikasi padahal di Supabase sudah ada
**Solusi:**
1. Hard refresh browser (`Ctrl + Shift + R` atau `Cmd + Shift + R`)
2. Buka browser console untuk cek error
3. Verifikasi API keys benar di `.env`

### Lapangan waktu (time_slots) kosong
**Solusi:**
Time slots di-generate secara dinamis saat booking. Panggil `generateTimeSlots()`:
```typescript
import { generateTimeSlots } from '@/lib/carwashApi'

await generateTimeSlots('2026-02-10', 'carwash_small_medium')
```

---

## 📝 Next Steps

1. ✅ Setup Supabase
2. ✅ Run migration SQL
3. ✅ Setup environment variables
4. 📍 **Update Services Component** untuk fetch dari API
5. 📍 **Update Booking Component** untuk save ke database
6. 📍 Implementasi admin dashboard untuk edit layanan

---

## 🎯 Quick Reference

| Task | Command |
|------|---------|
| Install deps | `npm install @supabase/supabase-js` |
| Start dev | `npm run dev` |
| Build prod | `npm run build` |
| Copy .env | `cp .env.example .env` |
| View Supabase | https://app.supabase.com |

---

**Created**: February 2, 2026
**Version**: 1.0.0
**Status**: Ready for Implementation
