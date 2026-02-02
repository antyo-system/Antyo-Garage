# Midtrans Payment Gateway Setup Guide

## Langkah 1: Daftar Akun Midtrans

1. Buka https://dashboard.midtrans.com
2. Klik "Sign Up" atau login jika sudah punya akun
3. Pilih tipe bisnis: Retail/Service
4. Lengkapi data perusahaan

## Langkah 2: Dapatkan API Keys

1. Login ke Dashboard Midtrans
2. Masuk ke **Settings** → **Access Keys**
3. Pilih **Sandbox** (untuk testing)
4. Copy kedua keys:
   - **Server Key** - RAHASIA (gunakan di backend)
   - **Client Key** - PUBLIC (boleh di frontend)

```
Sandbox Server Key:  SB-Mid-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
Sandbox Client Key:  SB-Mid-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

## Langkah 3: Setup Environment Variables

Update file `.env` dengan keys yang sudah di-copy:

```env
# Midtrans Configuration
VITE_MIDTRANS_CLIENT_KEY=SB-Mid-xxxxxxxxxxxxxxxxxxxxx  # Sandbox Client Key
VITE_MIDTRANS_SERVER_KEY=SB-Mid-xxxxxxxxxxxxxxxxxxxxx   # Sandbox Server Key
VITE_MIDTRANS_ENV=sandbox                              # 'sandbox' atau 'production'
```

⚠️ **PENTING:** 
- `VITE_MIDTRANS_SERVER_KEY` hanya boleh di-gunakan di backend
- Jangan commit `.env` ke Git (sudah di `.gitignore`)
- Untuk production, ganti dengan Production keys

## Langkah 4: Setup Database (Transactions Table)

1. Buka Supabase Dashboard
2. Masuk ke **SQL Editor**
3. Klik **New Query**
4. Copy-paste isi file `sql/create_transactions_table.sql`
5. Klik **Run**

Atau gunakan Supabase CLI:
```bash
supabase migration new create_transactions_table
# (copy isi file create_transactions_table.sql ke migration file)
supabase migration up
```

## Langkah 5: Testing Payment Flow

### Test Payment Links

Setelah user booking, payment link akan dibuat otomatis:

1. Form booking → Click "Konfirmasi Booking"
2. User diarahkan ke payment page Midtrans
3. Pilih metode pembayaran (Credit Card, Bank Transfer, E-wallet, dll)

### Test Dengan Card Nomor

Di Sandbox Midtrans, gunakan test card:

**Successful Payment:**
- Card Number: `4111 1111 1111 1111`
- Expiry: `12/25`
- CVV: `123`
- OTP: Apapun

**Failed Payment:**
- Card Number: `5555 5555 5555 4444`

## Langkah 6: Setup Webhook (Optional tapi RECOMMENDED)

Webhook memastikan status payment otomatis update jika user tidak me-return ke website:

1. Di Midtrans Dashboard → **Settings** → **Notification URL**
2. Setup endpoint webhook:
   ```
   POST https://yourdomain.com/api/webhook/midtrans
   ```
3. Implementasi webhook handler di backend untuk update transaction status

Contoh webhook payload:
```json
{
  "transaction_id": "...",
  "order_id": "...",
  "transaction_status": "settlement",
  "fraud_status": "accept",
  "payment_type": "credit_card"
}
```

## Langkah 7: Implementasi di Aplikasi (SUDAH DONE!)

### 1. Create Booking dengan Payment Link

```typescript
// Di BookingForm.tsx, setelah booking berhasil dibuat:
const paymentResult = await createPaymentLink(
  bookingId,
  bookingCode,
  customerName,
  customerEmail,
  customerPhone,
  amount,
  serviceDetails
)

// Redirect ke payment link
window.location.href = paymentResult.payment_url
```

### 2. Track Payment Status

```typescript
// Di PaymentStatus.tsx:
const statusResult = await getPaymentStatus(transactionId)

// Status bisa: pending, success, failed
if (statusResult.status === 'success') {
  // Booking siap diproses
}
```

### 3. Database Record

Setiap pembayaran tersimpan di tabel `transactions`:
```sql
SELECT * FROM transactions 
WHERE booking_id = 'xxx' 
ORDER BY created_at DESC;
```

## Fitur Payment

✅ **Yang sudah implemented:**
- Payment Link creation otomatis
- Status tracking via Midtrans API
- Database logging semua transactions
- Auto-redirect ke payment page
- PaymentStatus page untuk tracking

⚠️ **Yang OPTIONAL:**
- Webhook untuk automatic status update
- Email notification pada payment success/fail
- Admin dashboard untuk lihat semua transactions
- Refund management
- Recurring payments

## Testing Checklist

- [ ] Environment variables sudah set di `.env`
- [ ] Transactions table sudah dibuat di Supabase
- [ ] Book service dan lihat payment link muncul
- [ ] Klik payment link → Midtrans page muncul
- [ ] Test dengan card nomor sandbox
- [ ] Payment status berubah ke "success"
- [ ] Email confirmation terkirim

## Troubleshooting

### "Payment link tidak terbuat"
- Check: `VITE_MIDTRANS_SERVER_KEY` di `.env`
- Check: Response error di browser console
- Pastikan sudah register di Midtrans

### "Midtrans API error"
- Verify Server Key dan Client Key di Midtrans dashboard
- Pastikan environment set ke 'sandbox' untuk testing
- Check network tab untuk melihat API response

### "Transaction tidak tersimpan di database"
- Check: Transactions table sudah di-create di Supabase
- Check: Database connection string
- Verify: Foreign key constraint untuk bookings

## Berikutnya

1. Setup Production keys setelah testing sukses
2. Implementasi webhook untuk automatic status update
3. Custom UI untuk payment (opsional)
4. Email notifications
5. Admin dashboard untuk transaction reporting

## Resources

- 📚 [Midtrans Documentation](https://docs.midtrans.com)
- 🧪 [Midtrans Sandbox](https://app.sandbox.midtrans.com)
- 💳 [Payment Methods Support](https://midtrans.com/id/payment-methods)
- 🔐 [Security Best Practices](https://docs.midtrans.com/en/technical-reference/api-json.html#authenticate-request)
