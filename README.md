# 🚗 Antyo Garage Carwash

Website layanan carwash profesional dengan sistem reservasi online yang mudah digunakan. Memudahkan pelanggan untuk melihat layanan, memesan, dan melihat portofolio hasil kerja kami.

---

## 🛠️ Tech Stack

- **Frontend Framework**: React 18+ dengan TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router
- **Component Architecture**: Modular & Reusable

---

## ✨ Fitur yang Tersedia

### ✅ **Fitur Sudah Implemented**

#### 1. **Home Page**

- Hero section dengan brand introduction
- Call-to-action ke halaman reservasi
- Responsive design untuk semua devices

#### 2. **Reservasi Layanan** (Services + Booking gabung dalam 1 halaman)

**Showcase Layanan:**

- 4 paket layanan: Basic Wash, Premium Wash, Detailing, Full Service
- Detail harga, durasi, dan fitur setiap paket
- Card design yang menarik dan informatif
- Tombol "Pilih Paket" untuk trigger booking

**Multi-Step Booking Form:**

- **Step 1**: Pilih Layanan (radio buttons dengan preview)
- **Step 2**: Pilih Jadwal (calendar + time slots dengan status ketersediaan)
- **Step 3**: Detail Kendaraan (tipe, plat nomor, warna, catatan khusus)
- **Step 4**: Data Kontak (nama, telepon, email, metode pembayaran)
- **Step 5**: Review & Konfirmasi (ringkasan lengkap sebelum submit)
- Progress bar visual untuk user guidance
- Form validation otomatis
- Automatic booking code generation
- Pre-selected service saat klik "Pilih Paket"

#### 3. **Galeri Hasil Kerja** (Before-After Gallery)

- Interactive before-after slider dengan drag/touch support
- 6+ showcase items dengan berbagai jenis layanan
- Filter berdasarkan jenis layanan
- Responsive grid layout (1-2 kolom)
- Metadata: tanggal, deskripsi, service tag
- CTA link ke halaman reservasi

#### 4. **Navigation Bar**

- Logo/Brand name "IA Garage"
- Menu: Home, **Reservasi Layanan**, Gallery, About, Contact, Login
- Responsive mobile navigation
- Styling profesional dengan warna blue accent

#### 5. **About Page** (Basic template)

- Informasi tentang IA Garage
- Visi & misi perusahaan

#### 6. **Contact Page** (Basic template)

- Form kontak untuk inquiries

#### 7. **Login Page** (Basic template)

- Authentication interface

---

## 🚧 Fitur yang Akan Datang

### Fase 2 - Backend & Database

- [ ] Backend server (Node.js/Express)
- [ ] Database (PostgreSQL/MongoDB)
- [ ] API Endpoints untuk booking
- [ ] User authentication
- [ ] Email & SMS notifications

### Fase 3 - Payment Integration

- [ ] Payment gateway (Midtrans, Xendit)
- [ ] Invoice generation
- [ ] Payment tracking

### Fase 4 - Customer Features

- [ ] Customer profile & history
- [ ] Reschedule & cancellation
- [ ] Rating & review system
- [ ] Push notifications

### Fase 5 - Admin Features

- [ ] Admin dashboard
- [ ] Booking management
- [ ] Analytics & reports

---

## 📋 Harga Layanan

| Paket        | Harga      | Durasi |
| ------------ | ---------- | ------ |
| Basic Wash   | Rp 50.000  | 30 min |
| Premium Wash | Rp 100.000 | 45 min |
| Detailing    | Rp 150.000 | 60 min |
| Full Service | Rp 200.000 | 90 min |

---

## 🚀 Setup & Run

### Prerequisites

- Node.js v16+
- npm atau yarn

### Installation

```bash
git clone https://github.com/Cepot-Tech/ia-Garage.git
cd ia-Garage
npm install
npm run dev
```

Dev server: `http://localhost:5173/`

---

## 📁 Struktur Project

```
src/
├── components/
│   ├── BookingForm.tsx          # Multi-step booking form
│   ├── BeforeAfterSlider.tsx    # Before-after slider
│   ├── ServiceCard.tsx          # Service card
│   ├── Header.tsx               # Navigation
│   └── Footer.tsx               # Footer
├── pages/
│   ├── Home.tsx
│   ├── Services.tsx             # Services + Booking
│   ├── Booking.tsx              # Redirect ke Services
│   ├── Gallery.tsx              # Before-after gallery
│   ├── About.tsx
│   ├── Contact.tsx
│   └── Login.tsx
├── App.tsx                      # Routing
├── main.tsx                     # Entry point
└── index.css                    # Global styles
```

---

## 🎨 Design Highlights

- Responsive Design (mobile, tablet, desktop)
- Modern UI dengan Tailwind CSS
- Multi-step form dengan progress bar
- Interactive before-after slider
- Professional styling

---

## 📱 Browser Support

Chrome, Firefox, Safari, Edge (latest)
Mobile: iOS Safari, Chrome Mobile

---

## 📧 Contact

- Email: support@antyogarage.com
- Phone: 0812-XXXX-XXXX
- Jam Operasional: Senin-Minggu, 08:00-18:00

---

© 2026 Antyo Garage Carwash. All rights reserved.

**Version**: 0.1.0 (Beta) | **Last Updated**: February 2026 | **Status**: Active Development
