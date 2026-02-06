# Time Slots Booking Logic - Service Independence Architecture

## Overview

IA Garage menggunakan **service-independent time slot system**. Setiap service memiliki timeline terpisah dengan capacity sendiri.

---

## Visual Architecture

### 1. Sistem Slot Terpisah Per Service

```
Timeline: Feb 7, 2026

SERVICE A: CAR WASH SMALL (30 min)
├─ 08:00-08:30 │████│ Booked (User A)
├─ 08:35-09:05 │    │ Available
├─ 09:10-09:40 │    │ Available
├─ 09:45-10:15 │    │ Available
└─ ...terus ke jam 22:00

SERVICE B: POLES KACA (45 min)
├─ 08:00-08:45 │    │ Available
├─ 08:50-09:35 │    │ Available
├─ 09:40-10:25 │████│ Booked (User B)
└─ ...terus ke jam 22:00

SERVICE C: AC SERVICE (120 min)
├─ 08:00-10:00 │    │ Available
├─ 10:05-12:05 │    │ Available
└─ ...terus ke jam 22:00
```

**Hasil:** Jam 08:00 bisa di-book 3 user BERBEDA dengan service BERBEDA! ✅

---

## Scenario Booking Real-World

### Scenario 1: Booking Berbeda Service, Jam Sama

```
WAKTU: 08:00 AM (Feb 7, 2026)

┌─────────────────────────────────────────────────────┐
│ USER A: Book Car Wash Small (08:00-08:30)           │
└─────────────────────────────────────────────────────┘
    ↓
    Database INSERT:
    ├─ service_id: 'carwash_small_medium'
    ├─ booking_date: '2026-02-07'
    ├─ time_slot_id: <slot 08:00-08:30 for CS>
    └─ booking_status: 'confirmed'
    
    Effect pada Time Slots:
    ├─ CAR WASH slot 08:00: ████ (booked_count: 1/1) [PENUH]
    ├─ POLES KACA slot 08:00: [untouched - KOSONG still ✅]
    └─ AC SERVICE slot 08:00: [untouched - KOSONG still ✅]

─────────────────────────────────────────────────────────

┌─────────────────────────────────────────────────────┐
│ USER B: Book Poles Kaca (08:00-08:45)               │
└─────────────────────────────────────────────────────┘
    ↓
    Database INSERT:
    ├─ service_id: 'poles_kaca_small'
    ├─ booking_date: '2026-02-07'
    ├─ time_slot_id: <slot 08:00-08:45 for PK>
    └─ booking_status: 'confirmed'
    
    Effect pada Time Slots:
    ├─ CAR WASH slot 08:00: ████ [TIDAK BERUBAH]
    ├─ POLES KACA slot 08:00: ████ (booked_count: 1/1) [PENUH]
    └─ AC SERVICE slot 08:00: [untouched - KOSONG still ✅]

─────────────────────────────────────────────────────────

┌─────────────────────────────────────────────────────┐
│ USER C: Book AC Service (08:00-10:00)               │
└─────────────────────────────────────────────────────┘
    ↓
    Database INSERT:
    ├─ service_id: 'ac_service_small'
    ├─ booking_date: '2026-02-07'
    ├─ time_slot_id: <slot 08:00-10:00 for AC>
    └─ booking_status: 'confirmed'
    
    Effect pada Time Slots:
    ├─ CAR WASH slot 08:00: ████ [TIDAK BERUBAH]
    ├─ POLES KACA slot 08:00: ████ [TIDAK BERUBAH]
    └─ AC SERVICE slot 08:00: ████ (booked_count: 1/1) [PENUH]

═══════════════════════════════════════════════════════════

HASIL AKHIR:
✅ User A: Car Wash 08:00-08:30 - CONFIRMED
✅ User B: Poles Kaca 08:00-08:45 - CONFIRMED  
✅ User C: AC Service 08:00-10:00 - CONFIRMED

Database Bookings:
│ booking_id │ user_id │ service_id       │ time_slot_id │ booking_status │
├────────────┼─────────┼──────────────────┼──────────────┼────────────────┤
│ B001       │ UA      │ carwash_small    │ TS001        │ confirmed      │
│ B002       │ UB      │ poles_kaca_small │ TS1001       │ confirmed      │
│ B003       │ UC      │ ac_service_small │ TS2001       │ confirmed      │
└────────────┴─────────┴──────────────────┴──────────────┴────────────────┘
```

---

### Scenario 2: Booking Sama Service, Jam Sama (Penuh)

```
KONDISI AWAL:
Car Wash Small (max_concurrent: 1)
├─ 08:00-08:30 │████│ Booked (User A)
├─ 08:30-09:00 │    │ Available

─────────────────────────────────────────────────────────

┌─────────────────────────────────────────────────────┐
│ USER D: Try Book Car Wash Small (08:00-08:30)       │
└─────────────────────────────────────────────────────┘
    ↓
    CHECK:
    ├─ booking_date: '2026-02-07'
    ├─ time_slot_id: TS001 (08:00-08:30 for CS)
    ├─ current booked_count: 1
    ├─ max_concurrent_bookings: 1
    └─ Check: 1 >= 1? YES → PENUH!

    Action: REJECT ❌
    Error: "Slot penuh untuk waktu tersebut"

─────────────────────────────────────────────────────────

ALTERNATIF - User D book slot selanjutnya:

┌─────────────────────────────────────────────────────┐
│ USER D: Book Car Wash Small (08:35-09:05)           │
└─────────────────────────────────────────────────────┘
    ↓
    CHECK:
    ├─ booking_date: '2026-02-07'
    ├─ time_slot_id: TS002 (08:35-09:05 for CS)
    ├─ current booked_count: 0
    ├─ max_concurrent_bookings: 1
    └─ Check: 0 < 1? YES → AVAILABLE! ✅

    Action: ACCEPT ✅
    Database INSERT successful

═══════════════════════════════════════════════════════════

HASIL AKHIR:
❌ User D: Car Wash 08:00-08:30 - REJECTED (slot penuh)
✅ User D: Car Wash 08:35-09:05 - CONFIRMED (next slot)
```

---

## Database Schema Illustration

### Table: time_slots

```sql
SELECT 
  id,
  booking_date,
  time_start,
  time_end,
  service_id,
  max_concurrent_bookings,
  booked_count,
  is_available
FROM time_slots
WHERE booking_date = '2026-02-07'
ORDER BY service_id, time_start;
```

**Output:**
```
 id   │ booking_date │ time_start │ time_end  │ service_id        │ max │ booked │ available
──────┼──────────────┼────────────┼───────────┼───────────────────┼─────┼────────┼──────────
 TS001│ 2026-02-07   │ 08:00:00   │ 08:30:00  │ carwash_small     │ 1   │ 1      │ true
 TS002│ 2026-02-07   │ 08:35:00   │ 09:05:00  │ carwash_small     │ 1   │ 0      │ true
 TS003│ 2026-02-07   │ 09:10:00   │ 09:40:00  │ carwash_small     │ 1   │ 0      │ true
──────┼──────────────┼────────────┼───────────┼───────────────────┼─────┼────────┼──────────
TS1001│ 2026-02-07   │ 08:00:00   │ 08:45:00  │ poles_kaca_small  │ 1   │ 1      │ true
TS1002│ 2026-02-07   │ 08:50:00   │ 09:35:00  │ poles_kaca_small  │ 1   │ 0      │ true
──────┼──────────────┼────────────┼───────────┼───────────────────┼─────┼────────┼──────────
TS2001│ 2026-02-07   │ 08:00:00   │ 10:00:00  │ ac_service_small  │ 1   │ 1      │ true
TS2002│ 2026-02-07   │ 10:05:00   │ 12:05:00  │ ac_service_small  │ 1   │ 0      │ true
```

### Table: bookings

```sql
SELECT 
  id,
  customer_name,
  service_id,
  time_slot_id,
  booking_date,
  booking_status
FROM bookings
WHERE booking_date = '2026-02-07'
ORDER BY id;
```

**Output:**
```
 id   │ customer_name │ service_id           │ time_slot_id │ booking_date │ booking_status
──────┼───────────────┼──────────────────────┼──────────────┼──────────────┼────────────────
 B001 │ User A        │ carwash_small        │ TS001        │ 2026-02-07   │ confirmed
 B002 │ User B        │ poles_kaca_small     │ TS1001       │ 2026-02-07   │ confirmed
 B003 │ User C        │ ac_service_small     │ TS2001       │ 2026-02-07   │ confirmed
```

---

## Key Points

### 1. Independence
```
Service A Penuh ≠ Service B Penuh
```
- Setiap service have separate time_slots
- Booking satu service tidak affect service lain

### 2. Concurrent Bookings

```
SAME SERVICE, SAME TIME + max_concurrent=2:

Car Wash (max_concurrent: 2)
├─ 08:00-08:30
│  ├─ Slot 1: User A ✅
│  └─ Slot 2: User B ✅
│
└─ 2/2 FULL untuk timeslot ini

Tapi POLES KACA jam 08:00 masih kosong ✅
```

### 3. Time Granularity

Service A: 30 min duration
```
08:00 - 08:30 ← Slot 1
08:35 - 09:05 ← Slot 2 (5 min gap)
09:10 - 09:40 ← Slot 3 (5 min gap)
```

Service B: 45 min duration
```
08:00 - 08:45 ← Slot 1 (different duration = different slots!)
08:50 - 09:35 ← Slot 2
```

Tidak ada conflict karena slot-nya berbeda struktur.

---

## Practical Example: Peak Hour

```
08:00 AM - Everything starts at once

CAPACITY at 08:00:
├─ Car Wash Small: 1 slot × 1 max = 1 user
├─ Car Wash Medium: 1 slot × 1 max = 1 user
├─ Car Wash Large: 1 slot × 1 max = 1 user
├─ Poles Kaca Small: 1 slot × 1 max = 1 user
├─ Poles Kaca M/L: 1 slot × 1 max = 1 user
├─ AC Service: 1 slot × 1 max = 1 user
├─ ...
└─ 29 services × 1 max = 29 concurrent users possible ✅

TOTAL CONCURRENT USERS: 29 at 08:00!
(If all book different services)

Database impact:
├─ Insert 29 bookings
├─ Update 29 booked_count
├─ No conflict
└─ All SUCCESS ✅
```

---

## Error Scenarios

### ❌ Scenario: User Tries to Book Full Slot (Same Service)

```
User wants: Car Wash Small @ 08:00 (tapi sudah booked)

System Check:
  SELECT COUNT(*)
  FROM bookings
  WHERE booking_date = '2026-02-07'
  AND time_slot_id = 'TS001'
  AND booking_status != 'cancelled'
  
  Result: 1 row → 1 booking exist
  Max allowed: 1
  Check: 1 >= 1? TRUE

Response: ❌ REJECT
Message: "Slot sudah penuh. Pilih waktu lain."
```

### ✅ Scenario: User Books Different Service, Same Time

```
User wants: Poles Kaca @ 08:00 (different service)

System Check:
  SELECT COUNT(*)
  FROM bookings
  WHERE booking_date = '2026-02-07'
  AND service_id = 'poles_kaca_small'
  AND time_slot_id = 'TS1001'  ← DIFFERENT TIME_SLOT
  AND booking_status != 'cancelled'
  
  Result: 0 rows → no booking exist
  Max allowed: 1
  Check: 0 < 1? TRUE

Response: ✅ ACCEPT
Action: Insert booking untuk service BERBEDA
```

---

## Conclusion

**Key Insight:** Time slots dibatasi per **service_id**, bukan per **time_start**.

```
SLOT IDENTIFIER:
├─ booking_date (sama untuk semua service)
├─ time_start (bisa sama, tapi...)
├─ time_end (berbeda per service duration)
└─ service_id (INI YANG BEDA! ✅)

Result: 08:00 bisa accommodate 29 user berbeda service sekaligus!
```

Sistem ini memungkinkan:
- ✅ Flexibility maksimal
- ✅ Capacity optimal
- ✅ No resource contention
- ✅ Fair allocation

Perfect untuk multiple-service business model! 🎯
