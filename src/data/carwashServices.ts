/**
 * Data Struktur Lengkap IA Garage Carwash
 * Dengan durasi estimate, harga, dan tipe layanan
 * Format siap untuk Supabase
 */

export const CARWASH_SERVICES = {
  categories: [
    {
      id: 'carwash',
      name: 'Carwash + Fogging',
      description: 'Paket cuci standar dengan fogging',
      displayOrder: 1
    },
    {
      id: 'addon',
      name: 'Paket Add-On',
      description: 'Tambahan untuk carwash standar',
      displayOrder: 2
    },
    {
      id: 'ac_service',
      name: 'Servis AC Mobil',
      description: 'Layanan service AC kendaraan',
      displayOrder: 3
    },
    {
      id: 'paket_ekonomis',
      name: 'Paket Ekonomis',
      description: 'Paket lengkap harga terjangkau',
      displayOrder: 4
    },
    {
      id: 'paket_premium',
      name: 'Paket Premium',
      description: 'Paket lengkap premium',
      displayOrder: 5
    },
    {
      id: 'poles_kaca',
      name: 'Poles Jamur Kaca',
      description: 'Layanan poles kaca anti jamur',
      displayOrder: 6
    },
    {
      id: 'nano_burn',
      name: 'Nano Burn (Cuci Lampu)',
      description: 'Pembersihan lampu dengan nano coating',
      displayOrder: 7
    }
  ],

  services: [
    // CARWASH + FOGGING - MOBIL
    {
      id: 'carwash_small_medium',
      category_id: 'carwash',
      name: 'Small/Medium',
      description: 'Mobil kecil/sedang dengan fogging',
      price: 50000,
      duration_minutes: 30,
      vehicle_type: 'mobil',
      size: 'small_medium',
      display_order: 1
    },
    {
      id: 'carwash_pickup',
      category_id: 'carwash',
      name: 'PickUp',
      description: 'PickUp mobil dengan fogging',
      price: 50000,
      duration_minutes: 35,
      vehicle_type: 'mobil',
      size: 'pickup',
      display_order: 2
    },
    {
      id: 'carwash_suv',
      category_id: 'carwash',
      name: 'Large (SUV)',
      description: 'Mobil SUV besar dengan fogging',
      price: 55000,
      duration_minutes: 40,
      vehicle_type: 'mobil',
      size: 'large_suv',
      display_order: 3
    },
    {
      id: 'carwash_double_cabin',
      category_id: 'carwash',
      name: 'Double Cabin',
      description: 'Double cabin dengan fogging',
      price: 65000,
      duration_minutes: 45,
      vehicle_type: 'mobil',
      size: 'double_cabin',
      display_order: 4
    },
    {
      id: 'carwash_minibus',
      category_id: 'carwash',
      name: 'Minibus (HIACE)',
      description: 'Minibus/HIACE dengan fogging',
      price: 80000,
      duration_minutes: 50,
      vehicle_type: 'mobil',
      size: 'minibus',
      display_order: 5
    },
    {
      id: 'carwash_truck',
      category_id: 'carwash',
      name: 'Truk 4/6 roda',
      description: 'Truk dengan fogging',
      price: 100000,
      duration_minutes: 60,
      vehicle_type: 'mobil',
      size: 'truck',
      display_order: 6
    },

    // CARWASH + FOGGING - MOTOR
    {
      id: 'carwash_motor_kecil',
      category_id: 'carwash',
      name: 'Cuci Motor Kecil',
      description: 'Motor kecil dengan fogging',
      price: 15000,
      duration_minutes: 15,
      vehicle_type: 'motor',
      size: 'small',
      display_order: 7
    },
    {
      id: 'carwash_motor_besar',
      category_id: 'carwash',
      name: 'Cuci Motor Besar',
      description: 'Motor besar dengan fogging',
      price: 20000,
      duration_minutes: 20,
      vehicle_type: 'motor',
      size: 'large',
      display_order: 8
    },
    {
      id: 'carwash_motor_sport',
      category_id: 'carwash',
      name: 'Cuci Motor Sport',
      description: 'Motor sport dengan fogging',
      price: 35000,
      duration_minutes: 25,
      vehicle_type: 'motor',
      size: 'sport',
      display_order: 9
    },
    {
      id: 'carwash_detailing_motor',
      category_id: 'carwash',
      name: 'Detailing Motor',
      description: 'Detailing profesional motor (mulai dari)',
      price: 500000,
      duration_minutes: 120,
      vehicle_type: 'motor',
      size: 'all',
      display_order: 10,
      is_starting_price: true
    },

    // PAKET ADD-ON
    {
      id: 'addon_car_washing_glass',
      category_id: 'addon',
      name: 'Car Washing Glass',
      description: 'Pembersihan kaca mobil profesional',
      price: 150000,
      duration_minutes: 30,
      vehicle_type: 'mobil',
      display_order: 1
    },
    {
      id: 'addon_car_washing_interior',
      category_id: 'addon',
      name: 'Car Washing Interior',
      description: 'Pembersihan interior mobil profesional',
      price: 200000,
      duration_minutes: 45,
      vehicle_type: 'mobil',
      display_order: 2
    },
    {
      id: 'addon_super_waxing',
      category_id: 'addon',
      name: 'Super Waxing Car',
      description: 'Waxing premium untuk mobil',
      price: 300000,
      duration_minutes: 60,
      vehicle_type: 'mobil',
      display_order: 3
    },

    // SERVIS AC
    {
      id: 'ac_clean_filter',
      category_id: 'ac_service',
      name: 'AC Clean + Filter',
      description: 'Pembersihan AC dan penggantian filter',
      price: 300000,
      duration_minutes: 60,
      vehicle_type: 'mobil',
      display_order: 1
    },
    {
      id: 'ac_service_small',
      category_id: 'ac_service',
      name: 'Servis AC (Small)',
      description: 'Service AC mobil small/medium',
      price: 650000,
      duration_minutes: 90,
      vehicle_type: 'mobil',
      size: 'small_medium',
      display_order: 2
    },
    {
      id: 'ac_service_medium',
      category_id: 'ac_service',
      name: 'Servis AC (Medium)',
      description: 'Service AC mobil medium/large',
      price: 750000,
      duration_minutes: 100,
      vehicle_type: 'mobil',
      size: 'medium_large',
      display_order: 3
    },
    {
      id: 'ac_service_large',
      category_id: 'ac_service',
      name: 'Servis AC (Large)',
      description: 'Service AC mobil large/minibus',
      price: 800000,
      duration_minutes: 120,
      vehicle_type: 'mobil',
      size: 'large',
      display_order: 4
    },

    // PAKET EKONOMIS
    {
      id: 'paket_ekonomis_small',
      category_id: 'paket_ekonomis',
      name: 'Paket Full (Small)',
      description: 'Paket lengkap untuk mobil small',
      price: 700000,
      duration_minutes: 120,
      vehicle_type: 'mobil',
      size: 'small_medium',
      display_order: 1
    },
    {
      id: 'paket_ekonomis_medium',
      category_id: 'paket_ekonomis',
      name: 'Paket Full (Medium)',
      description: 'Paket lengkap untuk mobil medium',
      price: 750000,
      duration_minutes: 150,
      vehicle_type: 'mobil',
      size: 'medium_large',
      display_order: 2
    },
    {
      id: 'paket_ekonomis_large',
      category_id: 'paket_ekonomis',
      name: 'Paket Full (Large)',
      description: 'Paket lengkap untuk mobil large',
      price: 900000,
      duration_minutes: 180,
      vehicle_type: 'mobil',
      size: 'large',
      display_order: 3
    },

    // PAKET PREMIUM
    {
      id: 'paket_premium_small',
      category_id: 'paket_premium',
      name: 'Paket Full (Small)',
      description: 'Paket premium lengkap untuk mobil small',
      price: 1900000,
      duration_minutes: 180,
      vehicle_type: 'mobil',
      size: 'small_medium',
      display_order: 1
    },
    {
      id: 'paket_premium_medium',
      category_id: 'paket_premium',
      name: 'Paket Full (Medium)',
      description: 'Paket premium lengkap untuk mobil medium',
      price: 2300000,
      duration_minutes: 210,
      vehicle_type: 'mobil',
      size: 'medium_large',
      display_order: 2
    },
    {
      id: 'paket_premium_large',
      category_id: 'paket_premium',
      name: 'Paket Full (Large)',
      description: 'Paket premium lengkap untuk mobil large',
      price: 2500000,
      duration_minutes: 240,
      vehicle_type: 'mobil',
      size: 'large',
      display_order: 3
    },

    // POLES KACA
    {
      id: 'poles_kaca_small',
      category_id: 'poles_kaca',
      name: 'Poles Kaca Small',
      description: 'Poles kaca anti jamur untuk mobil small',
      price: 200000,
      duration_minutes: 45,
      vehicle_type: 'mobil',
      size: 'small',
      display_order: 1
    },
    {
      id: 'poles_kaca_medium_large',
      category_id: 'poles_kaca',
      name: 'Poles Kaca M/Large',
      description: 'Poles kaca anti jamur untuk mobil medium/large',
      price: 250000,
      duration_minutes: 60,
      vehicle_type: 'mobil',
      size: 'medium_large',
      display_order: 2
    },
    {
      id: 'poles_kaca_baret',
      category_id: 'poles_kaca',
      name: 'Poles Kaca Baret',
      description: 'Poles kaca dengan menggunakan baret',
      price: 450000,
      duration_minutes: 90,
      vehicle_type: 'mobil',
      display_order: 3
    },

    // NANO BURN
    {
      id: 'nano_burn_small',
      category_id: 'nano_burn',
      name: 'Nano Burn Small',
      description: 'Cuci lampu dengan nano coating small',
      price: 400000,
      duration_minutes: 60,
      vehicle_type: 'mobil',
      size: 'small',
      display_order: 1
    },
    {
      id: 'nano_burn_medium',
      category_id: 'nano_burn',
      name: 'Nano Burn Medium',
      description: 'Cuci lampu dengan nano coating medium',
      price: 450000,
      duration_minutes: 75,
      vehicle_type: 'mobil',
      size: 'medium',
      display_order: 2
    },
    {
      id: 'nano_burn_large',
      category_id: 'nano_burn',
      name: 'Nano Burn Large',
      description: 'Cuci lampu dengan nano coating large',
      price: 500000,
      duration_minutes: 90,
      vehicle_type: 'mobil',
      size: 'large',
      display_order: 3
    }
  ],

  // Promo
  promos: [
    {
      id: 'promo_loyalty',
      name: '10x Cuci Gratis 1x',
      description: 'Setiap 10 kali cuci, gratis 1 kali cuci',
      type: 'loyalty_card',
      discount_type: 'free_service',
      is_active: true
    },
    {
      id: 'promo_turbo_wash',
      name: 'Turbo Wash',
      description: 'Cuci super cepat dengan biaya tambahan',
      type: 'additional_service',
      price_addition: 25000,
      duration_reduction_percent: 30,
      is_active: true
    }
  ],

  // Operating Hours (bisa diubah dari Supabase)
  operating_hours: {
    open_time: '08:00',
    close_time: '22:00',
    timezone: 'Asia/Jakarta'
  }
}

export default CARWASH_SERVICES
