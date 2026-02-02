# Perbaikan Error & Setup Guide

## ✅ Error yang Sudah Diperbaiki

### 1. **favicon.ico 404** ✅ FIXED
- Sudah menambahkan inline SVG favicon di `index.html`
- Favicon sekarang menampilkan emoji 🚗 warna orange

## ⚠️ Error yang Perlu Tindakan

### 2. **Payment API: localhost:5000 ERR_CONNECTION_REFUSED**

**Penyebab:** Backend server Node.js tidak berjalan

**Solusi:**

#### Option A: Jalankan Backend Server Lokal (Development)
```bash
cd server
npm install
npm start
```
Server akan berjalan di `localhost:5000`

#### Option B: Deploy ke Vercel (Production)
API sudah siap sebagai Vercel Serverless Function. Update frontend untuk menggunakan:

```tsx
// Di file payment/checkout
const API_URL = process.env.NODE_ENV === 'production' 
  ? 'https://ia-garage.vercel.app/api/create-transaction'
  : 'http://localhost:5000/api/create-transaction'

const response = await fetch(API_URL, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(paymentData)
})
```

#### Option C: Gunakan Proxy di Vite (Development)
Edit `vite.config.ts`:
```ts
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api')
      }
    }
  }
})
```

### 3. **booking 404**
- ✅ Route `/booking` sudah ada di App.tsx
- ✅ Component `Booking.tsx` sudah ada
- Error ini biasanya temporary atau kesalahan navigation

## 📝 Checklist Setup Lengkap

### Development Environment
- [ ] `npm install` - Install all dependencies
- [ ] `npm run dev` - Start frontend (Vite)
- [ ] Backend: `cd server && npm start` - Start backend jika diperlukan
- [ ] `.env` file sudah terisi dengan benar

### Environment Variables Verify
```
VITE_SUPABASE_URL ✅
VITE_SUPABASE_ANON_KEY ✅
VITE_MIDTRANS_CLIENT_KEY ✅
MIDTRANS_SERVER_KEY ✅ (Backend only)
MIDTRANS_IS_PROD=false ✅
```

### Testing Payment Flow
1. Login atau buat akun
2. Klik booking → Pilih layanan
3. Isi form booking
4. Klik "Proses Pembayaran"
5. Backend server harus berjalan untuk payment bekerja

## 🚀 Deployment (Vercel)

### Automatic (Recommended)
```bash
git push origin main
# Vercel otomatis deploy
```

### Manual
```bash
npm install -g vercel
vercel
```

## 📞 Troubleshooting

**Q: Masih error payment setelah menjalankan backend?**
A: Check:
1. Backend berjalan: `http://localhost:5000` (copy ke browser)
2. MIDTRANS_SERVER_KEY valid
3. Network/CORS issues di console

**Q: Favicon masih tidak muncul?**
A: Clear browser cache (Ctrl+Shift+Delete) lalu refresh

**Q: Build error di Vercel?**
A: Check `vercel.json` configuration dan pastikan Build Command: `npm run build`

---
Updated: February 2, 2026
