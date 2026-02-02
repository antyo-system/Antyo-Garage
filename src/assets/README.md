# Asset Management Guide

Folder ini menyimpan semua gambar dan asset statis untuk website IA Garage Carwash.

## 📁 Struktur Folder

```
src/assets/
├── services/          # Gambar untuk service cards
│   ├── carwash-fogging.jpg
│   ├── service-ac.jpg
│   └── nano-burn.jpg
├── products/          # Gambar untuk produk (Product page)
│   ├── shampoo.jpg
│   ├── coating.jpg
│   ├── detailing.jpg
│   └── ...
├── testimonials/      # Gambar profile customer reviews
│   ├── customer-1.jpg
│   ├── customer-2.jpg
│   └── ...
├── franchise/         # Gambar untuk Franchise page
│   ├── franchise-banner.jpg
│   └── package-1.jpg
├── training/          # Gambar untuk Training page
│   ├── training-banner.jpg
│   └── program-1.jpg
├── mkotor.png         # Before-After slider (kotor)
├── mbersih.png        # Before-After slider (bersih)
└── README.md          # File ini
```

## 🖼️ Cara Menggunakan

### Untuk Service Cards (Home.tsx)
```tsx
import carwashFogging from '../assets/services/carwash-fogging.jpg'

// Atau bisa juga menggunakan import langsung
const img = new URL('../assets/services/carwash-fogging.jpg', import.meta.url).href
```

### Untuk Product Page
```tsx
import productImage from '../assets/products/shampoo.jpg'
```

### Untuk Testimonial Images
```tsx
import testimonialImg from '../assets/testimonials/customer-1.jpg'
```

## 📋 Naming Convention

- Gunakan **lowercase** dengan **hyphen** (-) untuk separator
- Nama deskriptif dan mudah dipahami
- Contoh: `carwash-fogging.jpg`, `service-ac.jpg`, `nano-burn.jpg`

## 🎨 Format & Ukuran

### Format Gambar
- **Foto/Fotografi**: JPG (maksimal 800-1200px width)
- **Gambar dengan transparansi**: PNG
- **Icon**: SVG (jika tersedia)

### Rekomendasi Ukuran
- **Service Cards**: 800x600px (16:9 aspect ratio)
- **Product Images**: 400x400px (1:1 aspect ratio)
- **Testimonial Profile**: 100x100px (1:1 circular)
- **Banner/Hero**: 1920x1080px

## 📝 File Naming Examples

### Services
- `carwash-fogging.jpg` - Gambar Carwash + Fogging
- `service-ac-mobil.jpg` - Gambar Service AC Mobil
- `nano-burn.jpg` - Gambar Nano Burn

### Products
- `premium-shampoo.jpg`
- `nano-ceramic-coating.jpg`
- `interior-kit.jpg`

### Testimonials
- `james-robertson.jpg`
- `sarah-johnson.jpg`
- `mike-miller.jpg`

### Franchise
- `franchise-hero.jpg`
- `franchise-package-starter.jpg`
- `franchise-package-professional.jpg`

### Training
- `training-hero.jpg`
- `training-basic-carwash.jpg`
- `training-detailing-specialist.jpg`

## 🚀 Tips Optimasi

1. **Kompres gambar** sebelum upload menggunakan tools seperti:
   - TinyPNG
   - ImageOptim
   - Squoosh.app

2. **Gunakan responsive images** dengan srcset jika perlu multiple sizes

3. **Lazy loading** untuk performa lebih baik

4. **Alt text** selalu sertakan untuk accessibility

## 📦 Cara Update Gambar

1. Simpan gambar di folder yang sesuai
2. Update path di component (misalnya Home.tsx, Product.tsx)
3. Test di browser untuk memastikan gambar tampil dengan baik
4. Push ke repository

---
Last Updated: February 2, 2026
