-- ============================================================================
-- IA Garage Carwash - Supabase Migration
-- Initial Schema Setup
-- Copy-paste semua query ini ke Supabase SQL Editor
-- ============================================================================

-- 1. Create Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 2. Create Services Table
CREATE TABLE IF NOT EXISTS services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price INTEGER NOT NULL, -- dalam Rupiah
  duration_minutes INTEGER NOT NULL,
  vehicle_type VARCHAR(50), -- 'mobil' atau 'motor'
  size VARCHAR(50), -- small, medium, large, dll
  is_starting_price BOOLEAN DEFAULT FALSE, -- untuk harga mulai dari
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(category_id, name)
);

-- 3. Create Operating Hours Table
CREATE TABLE IF NOT EXISTS operating_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week INTEGER, -- 0 = Sunday, 1 = Monday, ..., 6 = Saturday (NULL = semua hari)
  open_time TIME NOT NULL DEFAULT '08:00',
  close_time TIME NOT NULL DEFAULT '22:00',
  is_open BOOLEAN DEFAULT TRUE,
  timezone VARCHAR(50) DEFAULT 'Asia/Jakarta',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 4. Create Time Slots Table
CREATE TABLE IF NOT EXISTS time_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_date DATE NOT NULL,
  time_start TIME NOT NULL,
  time_end TIME NOT NULL,
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  is_available BOOLEAN DEFAULT TRUE,
  max_concurrent_bookings INTEGER DEFAULT 1,
  current_bookings INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 5. Create Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code VARCHAR(50) UNIQUE NOT NULL,
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  time_slot_id UUID NOT NULL REFERENCES time_slots(id) ON DELETE RESTRICT,
  customer_name VARCHAR(255) NOT NULL,
  customer_phone VARCHAR(20) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  vehicle_type VARCHAR(50),
  vehicle_plate VARCHAR(50),
  vehicle_color VARCHAR(50),
  notes TEXT,
  payment_method VARCHAR(50), -- 'transfer', 'cash', 'ewallet'
  payment_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'paid', 'cancelled'
  booking_status VARCHAR(50) DEFAULT 'confirmed', -- 'pending', 'confirmed', 'completed', 'cancelled'
  total_price INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 6. Create Promo/Loyalti Table
CREATE TABLE IF NOT EXISTS promos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  type VARCHAR(50), -- 'loyalty_card', 'discount', 'additional_service'
  discount_type VARCHAR(50), -- 'free_service', 'percentage', 'fixed_amount'
  discount_value INTEGER, -- untuk percentage atau fixed amount
  service_id UUID REFERENCES services(id) ON DELETE SET NULL,
  price_addition INTEGER, -- untuk additional service
  duration_reduction_percent DECIMAL(5,2), -- untuk turbo wash
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 7. Create Loyalty Cards Table
CREATE TABLE IF NOT EXISTS loyalty_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_phone VARCHAR(20) NOT NULL UNIQUE,
  customer_name VARCHAR(255) NOT NULL,
  total_visits INTEGER DEFAULT 0,
  free_washes_earned INTEGER DEFAULT 0,
  free_washes_used INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- INDEXES untuk Performance
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_services_category_id ON services(category_id);
CREATE INDEX IF NOT EXISTS idx_services_vehicle_type ON services(vehicle_type);
CREATE INDEX IF NOT EXISTS idx_time_slots_booking_date ON time_slots(booking_date);
CREATE INDEX IF NOT EXISTS idx_time_slots_service_id ON time_slots(service_id);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_phone ON bookings(customer_phone);
CREATE INDEX IF NOT EXISTS idx_bookings_booking_date ON bookings(created_at);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(booking_status);
CREATE INDEX IF NOT EXISTS idx_loyalty_cards_phone ON loyalty_cards(customer_phone);

-- ============================================================================
-- INSERT DATA AWAL - CATEGORIES
-- ============================================================================

INSERT INTO categories (name, description, display_order) VALUES
('Carwash + Fogging', 'Paket cuci standar dengan fogging', 1),
('Paket Add-On', 'Tambahan untuk carwash standar', 2),
('Servis AC Mobil', 'Layanan service AC kendaraan', 3),
('Paket Ekonomis', 'Paket lengkap harga terjangkau', 4),
('Paket Premium', 'Paket lengkap premium', 5),
('Poles Jamur Kaca', 'Layanan poles kaca anti jamur', 6),
('Nano Burn (Cuci Lampu)', 'Pembersihan lampu dengan nano coating', 7)
ON CONFLICT (name) DO NOTHING;

-- ============================================================================
-- INSERT DATA AWAL - SERVICES (CARWASH + FOGGING)
-- ============================================================================

-- Get category ID for Carwash + Fogging
WITH carwash_category AS (
  SELECT id FROM categories WHERE name = 'Carwash + Fogging'
)
INSERT INTO services (category_id, name, description, price, duration_minutes, vehicle_type, size, display_order) VALUES
((SELECT id FROM carwash_category), 'Small/Medium', 'Mobil kecil/sedang dengan fogging', 50000, 30, 'mobil', 'small_medium', 1),
((SELECT id FROM carwash_category), 'PickUp', 'PickUp mobil dengan fogging', 50000, 35, 'mobil', 'pickup', 2),
((SELECT id FROM carwash_category), 'Large (SUV)', 'Mobil SUV besar dengan fogging', 55000, 40, 'mobil', 'large_suv', 3),
((SELECT id FROM carwash_category), 'Double Cabin', 'Double cabin dengan fogging', 65000, 45, 'mobil', 'double_cabin', 4),
((SELECT id FROM carwash_category), 'Minibus (HIACE)', 'Minibus/HIACE dengan fogging', 80000, 50, 'mobil', 'minibus', 5),
((SELECT id FROM carwash_category), 'Truk 4/6 roda', 'Truk dengan fogging', 100000, 60, 'mobil', 'truck', 6),
((SELECT id FROM carwash_category), 'Cuci Motor Kecil', 'Motor kecil dengan fogging', 15000, 15, 'motor', 'small', 7),
((SELECT id FROM carwash_category), 'Cuci Motor Besar', 'Motor besar dengan fogging', 20000, 20, 'motor', 'large', 8),
((SELECT id FROM carwash_category), 'Cuci Motor Sport', 'Motor sport dengan fogging', 35000, 25, 'motor', 'sport', 9),
((SELECT id FROM carwash_category), 'Detailing Motor', 'Detailing profesional motor (mulai dari)', 500000, 120, 'motor', 'all', 10)
ON CONFLICT (category_id, name) DO NOTHING;

-- ============================================================================
-- INSERT DATA AWAL - SERVICES (ADD-ON)
-- ============================================================================

WITH addon_category AS (
  SELECT id FROM categories WHERE name = 'Paket Add-On'
)
INSERT INTO services (category_id, name, description, price, duration_minutes, vehicle_type, display_order) VALUES
((SELECT id FROM addon_category), 'Car Washing Glass', 'Pembersihan kaca mobil profesional', 150000, 30, 'mobil', 1),
((SELECT id FROM addon_category), 'Car Washing Interior', 'Pembersihan interior mobil profesional', 200000, 45, 'mobil', 2),
((SELECT id FROM addon_category), 'Super Waxing Car', 'Waxing premium untuk mobil', 300000, 60, 'mobil', 3)
ON CONFLICT (category_id, name) DO NOTHING;

-- ============================================================================
-- INSERT DATA AWAL - SERVICES (AC SERVICE)
-- ============================================================================

WITH ac_category AS (
  SELECT id FROM categories WHERE name = 'Servis AC Mobil'
)
INSERT INTO services (category_id, name, description, price, duration_minutes, vehicle_type, display_order) VALUES
((SELECT id FROM ac_category), 'AC Clean + Filter', 'Pembersihan AC dan penggantian filter', 300000, 60, 'mobil', 1),
((SELECT id FROM ac_category), 'Servis AC (Small)', 'Service AC mobil small/medium', 650000, 90, 'mobil', 2),
((SELECT id FROM ac_category), 'Servis AC (Medium)', 'Service AC mobil medium/large', 750000, 100, 'mobil', 3),
((SELECT id FROM ac_category), 'Servis AC (Large)', 'Service AC mobil large/minibus', 800000, 120, 'mobil', 4)
ON CONFLICT (category_id, name) DO NOTHING;

-- ============================================================================
-- INSERT DATA AWAL - SERVICES (PAKET EKONOMIS)
-- ============================================================================

WITH ekonomis_category AS (
  SELECT id FROM categories WHERE name = 'Paket Ekonomis'
)
INSERT INTO services (category_id, name, description, price, duration_minutes, vehicle_type, size, display_order) VALUES
((SELECT id FROM ekonomis_category), 'Paket Full (Small)', 'Paket lengkap untuk mobil small', 700000, 120, 'mobil', 'small_medium', 1),
((SELECT id FROM ekonomis_category), 'Paket Full (Medium)', 'Paket lengkap untuk mobil medium', 750000, 150, 'mobil', 'medium_large', 2),
((SELECT id FROM ekonomis_category), 'Paket Full (Large)', 'Paket lengkap untuk mobil large', 900000, 180, 'mobil', 'large', 3)
ON CONFLICT (category_id, name) DO NOTHING;

-- ============================================================================
-- INSERT DATA AWAL - SERVICES (PAKET PREMIUM)
-- ============================================================================

WITH premium_category AS (
  SELECT id FROM categories WHERE name = 'Paket Premium'
)
INSERT INTO services (category_id, name, description, price, duration_minutes, vehicle_type, size, display_order) VALUES
((SELECT id FROM premium_category), 'Paket Full (Small)', 'Paket premium lengkap untuk mobil small', 1900000, 180, 'mobil', 'small_medium', 1),
((SELECT id FROM premium_category), 'Paket Full (Medium)', 'Paket premium lengkap untuk mobil medium', 2300000, 210, 'mobil', 'medium_large', 2),
((SELECT id FROM premium_category), 'Paket Full (Large)', 'Paket premium lengkap untuk mobil large', 2500000, 240, 'mobil', 'large', 3)
ON CONFLICT (category_id, name) DO NOTHING;

-- ============================================================================
-- INSERT DATA AWAL - SERVICES (POLES KACA)
-- ============================================================================

WITH poles_category AS (
  SELECT id FROM categories WHERE name = 'Poles Jamur Kaca'
)
INSERT INTO services (category_id, name, description, price, duration_minutes, vehicle_type, display_order) VALUES
((SELECT id FROM poles_category), 'Poles Kaca Small', 'Poles kaca anti jamur untuk mobil small', 200000, 45, 'mobil', 1),
((SELECT id FROM poles_category), 'Poles Kaca M/Large', 'Poles kaca anti jamur untuk mobil medium/large', 250000, 60, 'mobil', 2),
((SELECT id FROM poles_category), 'Poles Kaca Baret', 'Poles kaca dengan menggunakan baret', 450000, 90, 'mobil', 3)
ON CONFLICT (category_id, name) DO NOTHING;

-- ============================================================================
-- INSERT DATA AWAL - SERVICES (NANO BURN)
-- ============================================================================

WITH nano_category AS (
  SELECT id FROM categories WHERE name = 'Nano Burn (Cuci Lampu)'
)
INSERT INTO services (category_id, name, description, price, duration_minutes, vehicle_type, display_order) VALUES
((SELECT id FROM nano_category), 'Nano Burn Small', 'Cuci lampu dengan nano coating small', 400000, 60, 'mobil', 1),
((SELECT id FROM nano_category), 'Nano Burn Medium', 'Cuci lampu dengan nano coating medium', 450000, 75, 'mobil', 2),
((SELECT id FROM nano_category), 'Nano Burn Large', 'Cuci lampu dengan nano coating large', 500000, 90, 'mobil', 3)
ON CONFLICT (category_id, name) DO NOTHING;

-- ============================================================================
-- INSERT DATA AWAL - OPERATING HOURS
-- ============================================================================

INSERT INTO operating_hours (day_of_week, open_time, close_time, is_open) VALUES
(NULL, '08:00', '22:00', TRUE); -- NULL = semua hari sama

-- ============================================================================
-- INSERT DATA AWAL - PROMOS
-- ============================================================================

INSERT INTO promos (name, description, type, discount_type, is_active) VALUES
('10x Cuci Gratis 1x', 'Setiap 10 kali cuci, gratis 1 kali cuci', 'loyalty_card', 'free_service', TRUE),
('Turbo Wash', 'Cuci super cepat dengan biaya tambahan Rp 25.000', 'additional_service', 'fixed_amount', TRUE)
ON CONFLICT (name) DO NOTHING;

-- ============================================================================
-- DONE! Data ready untuk digunakan di aplikasi
-- ============================================================================
