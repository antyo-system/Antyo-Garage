# Supabase Authentication Setup Guide

## Langkah 1: Enable Email Authentication di Supabase

1. Buka [Supabase Dashboard](https://app.supabase.com)
2. Masuk ke Project Anda
3. Klik **Authentication** → **Providers**
4. Cari **Email** dan pastikan toggle **ON**
5. Klik "Save"

## Langkah 2: Configure Auth Settings (Optional)

1. Klik **Authentication** → **Policies**
2. Sesuaikan setting jika diperlukan:
   - **Email Confirmations**: Pilih OFF untuk development (ON untuk production)
   - **Double Confirm**: Sesuaikan kebutuhan
   - **Auto Confirm**: ON untuk development (testing)

## Langkah 3: Setup Frontend Environment

Environment variables sudah set di `.env`:
```
VITE_SUPABASE_URL=https://...
VITE_SUPABASE_ANON_KEY=...
```

## Langkah 4: Testing Authentication Flow

### Test Register
1. Buka http://localhost:5173/register
2. Isi form:
   - Nama Lengkap: "Budi Santoso"
   - Email: "budi@example.com"
   - Password: "password123"
   - Konfirmasi: "password123"
3. Klik "Daftar Akun"
4. Jika sukses, redirect ke login

### Test Login
1. Buka http://localhost:5173/login
2. Isi form dengan email dan password yang baru didaftar
3. Klik "Login"
4. Jika sukses, redirect ke booking page
5. Header akan menampilkan user info dengan dropdown

### Test Logout
1. Klik user info di header
2. Klik "Logout"
3. Redirect ke home page

## Fitur yang Sudah Diimplementasikan

✅ **AuthContext** - State management untuk auth
✅ **Register** - Form pendaftaran dengan validasi
✅ **Login** - Form login dengan session persistence
✅ **Logout** - Logout dengan cleanup state
✅ **Protected Routes** - Auto-redirect jika belum login
✅ **Header** - User dropdown menu dengan logout
✅ **Error Handling** - Pesan error yang user-friendly

## Database Structure

Supabase otomatis membuat tabel `auth.users` untuk menyimpan:
- `id` - User ID (UUID)
- `email` - Email user
- `encrypted_password` - Password terenkripsi
- `user_metadata` - Custom data (full_name, dll)
- `created_at` - Waktu registrasi
- `confirmed_at` - Waktu email dikonfirmasi

## API Functions di carwashApi.ts

Auth functions sudah di-handle oleh AuthContext, tapi untuk advanced:

```typescript
// Signup (dari AuthContext)
const { error } = await signUp(email, password, fullName)

// Login (dari AuthContext)
const { error } = await signIn(email, password)

// Get Current User
const { data: { user } } = await supabase.auth.getUser()

// Logout
await supabase.auth.signOut()

// Listen for auth changes
supabase.auth.onAuthStateChange((event, session) => {
  // Handle auth changes
})
```

## Security Notes

⚠️ **Production Considerations:**
1. Enable Email Confirmations (require email verification)
2. Setup Email Templates untuk welcome/confirmation
3. Configure SMTP untuk email delivery
4. Setup Row Level Security (RLS) untuk protected tables
5. Enable "Require email verification before sign in"
6. Setup rate limiting untuk prevent brute force

### RLS Policy Example (untuk bookings table)
```sql
-- Users hanya bisa lihat booking mereka sendiri
CREATE POLICY "Users can view their own bookings"
  ON bookings FOR SELECT
  USING (customer_email = auth.jwt() ->> 'email');
```

## Troubleshooting

### "Supabase not initialized"
- Check: `.env` file punya `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`
- Restart dev server

### "User already exists"
- Email sudah terdaftar, gunakan email baru

### "Invalid email address"
- Format email tidak valid (harus ada @)

### "Password is too weak"
- Password kurang dari 6 karakter

### Session tidak persist setelah page refresh
- Check: Supabase auth session storage di localStorage
- Buka DevTools → Application → LocalStorage
- Cari `sb-xxx-auth-token`

## Berikutnya

1. **Protect Booking Route** - Hanya authenticated users bisa booking
2. **Auto-fill Customer Info** - Ambil dari logged-in user
3. **Booking History** - Tampilkan booking user
4. **Password Recovery** - Email reset password
5. **Profile Page** - Edit user info
6. **Two-Factor Authentication** - OTP untuk security

## Resources

- 📚 [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- 🔐 [Auth Best Practices](https://supabase.com/docs/guides/auth/managing-user-data)
- 🚀 [Deploy to Production](https://supabase.com/docs/guides/platform/going-into-prod)
