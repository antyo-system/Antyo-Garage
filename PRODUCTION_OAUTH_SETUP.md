# Solusi Google OAuth untuk Production (Vercel)

## Masalah

Setelah deploy ke Vercel, Google OAuth redirect ke `http://localhost:3000/#access_token=...` bukannya ke production URL.

## Penyebab

Google OAuth perlu tahu redirect URI yang valid. Jika tidak dikonfigurasi dengan benar, dia akan:

1. Fallback ke default port (3000)
2. Tidak recognize production domain
3. Kembalikan error atau redirect ke default

## Solusi (Langkah Demi Langkah)

### Langkah 1: Update Google Cloud Console

1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Pilih project Anda (IA Garage)
3. Pergi ke **APIs & Services** → **Credentials**
4. Klik OAuth Client ID yang sudah dibuat
5. Update **Authorized redirect URIs** dengan SEMUA URL ini (copy-paste persis):

```
http://localhost:5173/
http://localhost:5174/
http://localhost:5175/
http://localhost:3000/
https://ia-garage.vercel.app/
https://antyogarage.id/
https://www.antyogarage.id/
```

6. Klik **Save**

### Langkah 2: Update Supabase Authentication URLs (PENTING!)

1. Buka [Supabase Dashboard](https://app.supabase.com)
2. Pilih project Anda
3. Pergi ke **Authentication** → **URL Configuration**
4. Update field berikut:

   **Site URL:**

   ```
   https://antyogarage.id
   ```

   **Redirect URLs** (Additional Redirect URLs) - Klik "Add URL" untuk setiap domain:

   ```
   https://antyogarage.id/**
   https://www.antyogarage.id/**
   https://ia-garage.vercel.app/**
   http://localhost:5173/**
   http://localhost:5174/**
   http://localhost:5175/**
   ```

5. Klik **Save**

**CRITICAL:** Jika tidak ada field "Additional Redirect URLs", coba:

- Pergi ke **Authentication** → **Settings**
- Cari section "Redirect URLs" atau "Additional Redirect URLs"
- Tambahkan semua domain production dan development

### Langkah 3: Update Supabase Google OAuth Provider

1. Di Supabase Dashboard, pergi ke **Authentication** → **Providers** → **Google**
2. Pastikan **Client ID** dan **Client Secret** sudah benar
3. Pastikan provider **Enabled**
4. Klik **Save**

### Langkah 4: Kode Update

✅ **Sudah dilakukan** - AuthContext sudah di-update untuk auto-detect environment:

```typescript
const signInWithGoogle = async () => {
  // Determine redirect URL based on environment
  let redirectTo = window.location.origin + "/";

  // If in production (Vercel), use proper redirect
  if (
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
  ) {
    // Production: use current origin
    redirectTo = window.location.origin + "/";
  } else {
    // Development: use localhost with current port
    redirectTo = `http://localhost:${window.location.port}/`;
  }

  const { error } = await sb.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: redirectTo },
  });
};
```

### Langkah 4: Kode Update

✅ **Sudah dilakukan** - AuthContext sudah di-update untuk auto-detect environment:

```typescript
const signInWithGoogle = async () => {
  // Determine redirect URL based on environment
  let redirectTo = window.location.origin + "/";

  // If in production (Vercel), use proper redirect
  if (
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
  ) {
    // Production: use current origin
    redirectTo = window.location.origin + "/";
  } else {
    // Development: use localhost with current port
    redirectTo = `http://localhost:${window.location.port}/`;
  }

  const { error } = await sb.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: redirectTo },
  });
};
```

### Langkah 5: Test

#### Development (Local)

```bash
npm run dev
# Seharusnya redirect ke http://localhost:5173/
```

#### Production (Vercel)

1. Deploy code ke Vercel: `git push`
2. Tunggu deploy selesai
3. Buka production URL
4. Klik "Login dengan Google"
5. Seharusnya redirect ke production domain, bukan localhost

### Troubleshooting

#### Masalah: Redirect masih ke localhost:3000

**Solusi:**

1. Clear browser cache/cookies
2. Buka URL production baru di incognito mode
3. Pastikan Vercel deployment sudah complete

#### Masalah: "Invalid OAuth Redirect URI"

**Solusi:**

1. Pastikan redirect URI di Google Cloud Console PERSIS sama dengan yang di Supabase
2. Tambahkan trailing slash: `https://domain.com/` (bukan `https://domain.com`)
3. Tunggu 5-10 menit untuk Google memproses perubahan

#### Masalah: Login berhasil tapi data tidak terload

**Solusi:**

1. Buka browser console (F12)
2. Cek apakah ada CORS error
3. Pastikan Supabase RLS policies allow public read on user data

## Checklist Final

- [ ] Google Cloud Console updated dengan semua redirect URIs
- [ ] Supabase OAuth provider enabled dengan credentials benar
- [ ] Code sudah di-update (otomatis - step 3 sudah dilakukan)
- [ ] Deploy ke Vercel: `git push`
- [ ] Test login dengan Google di production
- [ ] Test login dengan Google di development
- [ ] Verify email masuk ke inbox dengan Resend

## Domain Vercel Anda (IA Garage)

✅ **Sudah dikonfigurasi:**

```
https://ia-garage.vercel.app/
https://antyogarage.id/
https://www.antyogarage.id/
```

**Pastikan semua 3 domain sudah ditambahkan ke Google Cloud Console!**
