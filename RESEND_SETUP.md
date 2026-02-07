# Resend Email Integration Setup

## 1. Install Dependencies

```bash
npm install resend
```

## 2. Environment Variables

Tambahkan ke file `.env`:

```env
VITE_RESEND_API_KEY=re_xxxxxxxxxxxxx
VITE_FROM_EMAIL=noreply@antyogarage.com
```

## 3. Vercel Deployment

File `api/send-verification.js` sudah dibuat sebagai Vercel Serverless Function.

Deploy ke Vercel:

```bash
vercel --prod
```

## 4. Supabase Configuration

Disable email confirmation dari Supabase (karena pakai custom Resend):

1. Buka [Supabase Dashboard](https://app.supabase.com)
2. Pergi ke **Authentication** → **Email Templates**
3. Disable **Confirm Signup** template
4. Save changes

## 5. Testing Email Verification

### Test di Development

1. Register user baru di http://localhost:5173/register
2. API akan memanggil `/api/send-verification`
3. Cek console untuk error (kalau local API belum deploy)

### Test di Production (setelah deploy)

1. Register user baru di production URL
2. Cek email inbox untuk verification email dari "noreply@antyogarage.com"
3. Klik link verification
4. User akan di-redirect ke `/verify-email?token=xxx`
5. Token akan diverifikasi via Supabase
6. Setelah sukses, redirect ke login page

## 6. Email Template Customization

Edit file [api/send-verification.js](api/send-verification.js) untuk customize:

- Subject line
- HTML template
- Branding/logo
- Colors
- Footer text

## 7. Domain Verification (Production)

Untuk email production dari domain Anda sendiri:

1. Login ke [Resend Dashboard](https://resend.com/domains)
2. Tambah domain (misal: antyogarage.com)
3. Add DNS records yang diminta:
   - SPF record
   - DKIM record
   - DMARC record (optional)
4. Verify domain
5. Update `VITE_FROM_EMAIL=noreply@antyogarage.com`

## 8. Error Handling

Jika email gagal terkirim, user tetap bisa login tapi akan muncul warning "Email belum diverifikasi".

Untuk menangani ini, bisa tambahkan:

1. Resend verification button di dashboard
2. Auto-reminder setelah 24 jam
3. Manual verification oleh admin

## Notes

- Resend free tier: 100 emails/day, 3000 emails/month
- Email terkirim dalam hitungan detik
- Support HTML email dengan inline CSS
- Tracking email open/click (optional)
