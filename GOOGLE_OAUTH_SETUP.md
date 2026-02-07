# Google OAuth Setup untuk IA Garage

## 1. Setup Google OAuth di Supabase Dashboard

### Langkah 1: Dapatkan Google OAuth Credentials

1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Buat project baru atau pilih existing project
3. Pergi ke **APIs & Services** → **Credentials**
4. Klik **Create Credentials** → **OAuth client ID**
5. Pilih **Web application**
6. Isi:
   - **Name**: IA Garage
   - **Authorized JavaScript origins**:
     - `https://your-project-ref.supabase.co`
     - `http://localhost:5173` (untuk development)
   - **Authorized redirect URIs**:
     - `https://your-project-ref.supabase.co/auth/v1/callback`
7. Klik **Create** dan simpan **Client ID** dan **Client Secret**

### Langkah 2: Configure di Supabase

1. Buka [Supabase Dashboard](https://app.supabase.com)
2. Pilih project Anda
3. Pergi ke **Authentication** → **Providers**
4. Scroll ke **Google** dan klik **Enable**
5. Masukkan:
   - **Client ID**: (dari Google Cloud Console)
   - **Client Secret**: (dari Google Cloud Console)
6. Klik **Save**

### Langkah 3: Test

1. Buka aplikasi dan klik "Login dengan Google"
2. Pilih akun Google
3. Seharusnya redirect ke aplikasi dan otomatis login

## 2. Resend Email Verification Setup

### Langkah 1: Dapatkan Resend API Key

1. Daftar di [Resend](https://resend.com)
2. Verify domain Anda (misal: antyogarage.com)
3. Buat API Key di dashboard
4. Copy API Key

### Langkah 2: Setup Environment

1. Buka file `.env`
2. Tambahkan:
   ```
   VITE_RESEND_API_KEY=re_xxxxxxxxxxxxx
   VITE_FROM_EMAIL=noreply@antyogarage.com
   ```

### Langkah 3: Deploy Serverless Function

File `api/send-verification.js` sudah dibuat untuk handle email verification.

Deploy ke Vercel:

```bash
vercel --prod
```

### Langkah 4: Update Supabase

Disable email confirmation dari Supabase karena kita pakai custom:

1. Supabase Dashboard → **Authentication** → **Providers**
2. **Email** provider → **Confirm email** → **Disable**

## Production Deployment

Setelah deploy ke production (Vercel), ikuti dokumentasi di [PRODUCTION_OAUTH_SETUP.md](PRODUCTION_OAUTH_SETUP.md) untuk update Google OAuth redirect URIs.
