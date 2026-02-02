import React, { useState, useEffect } from 'react'
import { getServiceById, getAvailableTimeSlots, createBooking } from '../lib/carwashApi'
import { useMidtransPayment } from '../hooks/useMidtransPayment'

interface TimeSlot {
  id: string
  time_start: string
  time_end: string
  is_available: boolean
}

interface BookingData {
  name: string
  phone: string
  email: string
  service: string
  carType: string
  carPlate: string
  carColor: string
  date: string
  time: string
  notes: string
  paymentMethod: string
}

interface Service {
  id: string
  name: string
  price: number
  duration_minutes: number
  description: string
}

interface BookingFormProps {
  preSelectedService?: string
}

export default function BookingForm({ preSelectedService }: BookingFormProps){
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1)
  const [booking, setBooking] = useState<BookingData>({
    name: '',
    phone: '',
    email: '',
    service: preSelectedService || '',
    carType: '',
    carPlate: '',
    carColor: '',
    date: '',
    time: '',
    notes: '',
    paymentMethod: 'snap',
  })

  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [services, setServices] = useState<Service[]>([])
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
  const [loadingServices, setLoadingServices] = useState(true)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  
  const { createTransaction, isLoading: isPaymentLoading, error: paymentError, clearError: clearPaymentError } = useMidtransPayment({
    serverUrl: process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:5000'
  })

  // Fetch services on mount
  useEffect(() => {
    const fetchService = async () => {
      if (preSelectedService) {
        try {
          const serviceData = await getServiceById(preSelectedService)
          if (serviceData) {
            setSelectedService(serviceData)
            setServices([serviceData])
            setBooking(prev => ({ ...prev, service: preSelectedService }))
          }
        } catch (err) {
          console.error('Error fetching service:', err)
        }
      }
      setLoadingServices(false)
    }

    fetchService()
  }, [preSelectedService])

  // Fetch time slots when date changes
  useEffect(() => {
    const fetchSlots = async () => {
      if (booking.date && booking.service) {
        try {
          setLoadingSlots(true)
          const slots = await getAvailableTimeSlots(booking.date, booking.service)
          setTimeSlots(slots || [])
          setBooking(prev => ({ ...prev, time: '' })) // Reset selected time
        } catch (err) {
          console.error('Error fetching time slots:', err)
          setTimeSlots([])
        } finally {
          setLoadingSlots(false)
        }
      }
    }

    fetchSlots()
  }, [booking.date, booking.service])

  function handleChange(field: keyof BookingData, value: string) {
    setBooking(prev => ({ ...prev, [field]: value }))
  }

  function handleNext() {
    if (step < 5) setStep((step + 1) as 1 | 2 | 3 | 4 | 5)
  }

  function handlePrev() {
    if (step > 1) setStep((step - 1) as 1 | 2 | 3 | 4 | 5)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    
    try {
      setSubmitting(true)
      setSubmitMessage(null)
      clearPaymentError?.()

      // Find selected time slot
      const selectedSlot = timeSlots.find(slot => slot.time_start === booking.time)
      if (!selectedSlot) {
        throw new Error('Time slot tidak valid')
      }

      // Normalize inputs
      const normalizedEmail = booking.email.trim().toLowerCase()
      const normalizedName = booking.name.trim()

      // Basic email validation to prevent Midtrans 400
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(normalizedEmail)) {
        throw new Error('Format email tidak valid. Contoh: nama@email.com')
      }

      // Get service details
      const service = await getServiceById(booking.service)
      if (!service) {
        throw new Error('Service tidak ditemukan')
      }

      // Create booking data
      const bookingData = {
        service_id: booking.service,
        time_slot_id: selectedSlot.id,
        customer_name: normalizedName,
        customer_phone: booking.phone,
        customer_email: normalizedEmail,
        vehicle_type: booking.carType,
        vehicle_plate: booking.carPlate,
        vehicle_color: booking.carColor,
        notes: booking.notes,
        payment_method: booking.paymentMethod,
        total_price: service.price
      }

      // Create booking first
      const result = await createBooking(bookingData)
      
      if (!result) {
        throw new Error('Gagal membuat booking')
      }

      // Jika payment method adalah Snap (online payment), lakukan pembayaran
      if (booking.paymentMethod === 'snap') {
        try {
          const orderId = `ORDER-${result.booking_code || result.id || Date.now()}`
          
          await createTransaction(
            orderId,
            service.price,
            [
              {
                id: service.id,
                name: service.name,
                price: service.price,
                quantity: 1
              }
            ],
            {
              first_name: normalizedName,
              email: normalizedEmail,
              phone: booking.phone
            }
          )

          // Success message after payment
          const successText = `✓ Pembayaran Berhasil!\n\nKode Booking: ${result.booking_code}\n${booking.name} — ${booking.phone}\n${service.name}\n${booking.date} ${booking.time}\n\nKonfirmasi akan dikirim ke email Anda.`
          setSubmitMessage({
            type: 'success',
            text: successText
          })
        } catch (paymentErr) {
          // Jika payment gagal tapi booking sudah dibuat, tampilkan pesan khusus
          const errorMsg = paymentErr instanceof Error ? paymentErr.message : 'Payment gagal'
          console.error('❌ Payment error:', errorMsg)
          
          // Jika user menutup dialog tanpa bayar, tampilkan opsi untuk bayar lagi
          if (errorMsg.includes('closed by user')) {
            setSubmitMessage({
              type: 'error',
              text: `⚠️ Pembayaran dibatalkan.\n\nKode Booking: ${result.booking_code}\n\nAnda bisa melanjutkan pembayaran nanti atau hubungi customer service kami.`
            })
          } else {
            setSubmitMessage({
              type: 'error',
              text: `❌ Pembayaran gagal: ${errorMsg}\n\nKode Booking: ${result.booking_code}\n\nSilakan hubungi customer service untuk bantuan.`
            })
          }
          setSubmitting(false)
          return
        }
      } else {
        // Untuk metode pembayaran non-online (cash, transfer manual)
        const successText = `✓ Booking Berhasil!\n\nKode Booking: ${result.booking_code}\n${booking.name} — ${booking.phone}\n${service.name}\n${booking.date} ${booking.time}\n\nMetode Pembayaran: ${
          booking.paymentMethod === 'cash' ? 'Bayar di Tempat' : 'Transfer Manual'
        }\n\nKonfirmasi akan dikirim ke email Anda.`
        setSubmitMessage({
          type: 'success',
          text: successText
        })
      }

      // Reset form after 3 seconds
      setTimeout(() => {
        setStep(1)
        setBooking({
          name: '',
          phone: '',
          email: '',
          service: preSelectedService || '',
          carType: '',
          carPlate: '',
          carColor: '',
          date: '',
          time: '',
          notes: '',
          paymentMethod: 'snap',
        })
        setSelectedService(null)
        setSubmitMessage(null)
      }, 3000)
    } catch (error: any) {
      setSubmitMessage({
        type: 'error',
        text: `❌ Error: ${error.message || 'Terjadi kesalahan saat membuat booking'}`
      })
    } finally {
      setSubmitting(false)
    }
  }

  function getTodayDate() {
    const today = new Date()
    return today.toISOString().split('T')[0]
  }

  // Get 30 days ahead for date picker
  function getMaxDate() {
    const maxDate = new Date()
    maxDate.setDate(maxDate.getDate() + 30)
    return maxDate.toISOString().split('T')[0]
  }

  if (loadingServices) {
    return (
      <div className="text-center py-8">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="text-gray-600 mt-2">Memuat data layanan...</p>
      </div>
    )
  }

  if (submitMessage) {
    return (
      <div className={`p-8 rounded-lg text-center ${
        submitMessage.type === 'success' 
          ? 'bg-green-50 border border-green-200' 
          : 'bg-red-50 border border-red-200'
      }`}>
        <p className={`${submitMessage.type === 'success' ? 'text-green-800' : 'text-red-800'} whitespace-pre-line`}>
          {submitMessage.text}
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between mb-4">
          {[1, 2, 3, 4, 5].map(s => (
            <div
              key={s}
              className={`flex-1 h-2 mx-1 rounded-full transition-colors ${
                s <= step ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
        <div className="flex justify-between text-xs text-gray-600">
          <span>Layanan</span>
          <span>Jadwal</span>
          <span>Kendaraan</span>
          <span>Kontak</span>
          <span>Review</span>
        </div>
      </div>

      {/* STEP 1: Pilih Layanan */}
      {step === 1 && (
        <div>
          <h2 className="text-xl font-bold mb-4">Layanan Terpilih</h2>
          {selectedService ? (
            <div className="border-2 border-blue-600 bg-blue-50 rounded-lg p-4 mb-4">
              <div className="font-semibold text-lg">{selectedService.name}</div>
              <div className="text-sm text-gray-600 mt-1">{selectedService.description}</div>
              <div className="mt-3 flex gap-4">
                <div>
                  <span className="text-gray-600">Harga:</span>
                  <div className="font-bold text-blue-600">Rp {selectedService.price.toLocaleString('id-ID')}</div>
                </div>
                <div>
                  <span className="text-gray-600">Durasi:</span>
                  <div className="font-bold">{selectedService.duration_minutes} menit</div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-red-600 mb-4">Silakan pilih layanan di halaman sebelumnya</p>
          )}
          <p className="text-sm text-gray-600 bg-blue-50 p-3 rounded">
            ℹ️ Layanan yang Anda pilih sudah ditampilkan di atas.
          </p>
        </div>
      )}

      {/* STEP 2: Pilih Jadwal */}
      {step === 2 && (
        <div>
          <h2 className="text-xl font-bold mb-4">Pilih Jadwal</h2>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal</label>
            <input
              type="date"
              value={booking.date}
              onChange={e => handleChange('date', e.target.value)}
              min={getTodayDate()}
              max={getMaxDate()}
              required
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {booking.date && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Jam</label>
              {loadingSlots ? (
                <div className="text-center py-4">
                  <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  <p className="text-gray-600 mt-2 text-sm">Memuat jadwal tersedia...</p>
                </div>
              ) : timeSlots.length > 0 ? (
                <div className="grid grid-cols-4 gap-2">
                  {timeSlots.map(slot => (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={!slot.is_available}
                      onClick={() => handleChange('time', slot.time_start)}
                      className={`p-2 text-sm rounded border-2 transition-all ${
                        booking.time === slot.time_start
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : slot.is_available
                          ? 'border-gray-300 hover:border-blue-600'
                          : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      {slot.time_start}
                      {!slot.is_available && <div className="text-xs">Penuh</div>}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 bg-yellow-50 p-3 rounded">
                  ℹ️ Tidak ada jadwal tersedia untuk tanggal ini. Pilih tanggal lain.
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* STEP 3: Detail Kendaraan */}
      {step === 3 && (
        <div>
          <h2 className="text-xl font-bold mb-4">Detail Kendaraan</h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Tipe Kendaraan *</label>
            <select
              value={booking.carType}
              onChange={e => handleChange('carType', e.target.value)}
              required
              className="w-full border rounded px-3 py-2"
            >
              <option value="">- Pilih Tipe -</option>
              <option value="mobil">Mobil Penumpang</option>
              <option value="suv">SUV</option>
              <option value="pickup">Pickup</option>
              <option value="minibus">Minibus</option>
              <option value="motor">Motor</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Plat Nomor *</label>
              <input
                type="text"
                value={booking.carPlate}
                onChange={e => handleChange('carPlate', e.target.value.toUpperCase())}
                placeholder="AB 1234 CD"
                required
                className="w-full border rounded px-3 py-2 uppercase"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Warna</label>
              <input
                type="text"
                value={booking.carColor}
                onChange={e => handleChange('carColor', e.target.value)}
                placeholder="Putih"
                className="w-full border rounded px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Catatan Khusus</label>
            <textarea
              value={booking.notes}
              onChange={e => handleChange('notes', e.target.value)}
              placeholder="Misal: Ada kerusakan di... atau permintaan khusus..."
              rows={3}
              className="w-full border rounded px-3 py-2 text-sm"
            />
          </div>
        </div>
      )}

      {/* STEP 4: Data Kontak */}
      {step === 4 && (
        <div>
          <h2 className="text-xl font-bold mb-4">Data Kontak</h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Nama Lengkap *</label>
            <input
              type="text"
              value={booking.name}
              onChange={e => handleChange('name', e.target.value)}
              required
              className="w-full border rounded px-3 py-2"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Nomor Telepon *</label>
            <input
              type="tel"
              value={booking.phone}
              onChange={e => handleChange('phone', e.target.value)}
              placeholder="0812345678"
              required
              className="w-full border rounded px-3 py-2"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
            <input
              type="email"
              value={booking.email}
              onChange={e => handleChange('email', e.target.value)}
              required
              className="w-full border rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Metode Pembayaran</label>
            <div className="space-y-2">
              <label className="flex items-center p-3 border-2 rounded cursor-pointer" style={{borderColor: booking.paymentMethod === 'snap' ? '#2563eb' : '#d1d5db', backgroundColor: booking.paymentMethod === 'snap' ? '#eff6ff' : 'white'}}>
                <input
                  type="radio"
                  name="payment"
                  value="snap"
                  checked={booking.paymentMethod === 'snap'}
                  onChange={e => handleChange('paymentMethod', e.target.value)}
                  className="mr-2"
                />
                <div>
                  <div className="font-semibold text-sm">💳 Midtrans (Kartu Kredit, E-Wallet)</div>
                  <div className="text-xs text-gray-500">Bayar online dengan Snap payment gateway (aman & terpercaya)</div>
                </div>
              </label>

              <label className="flex items-center p-3 border-2 rounded cursor-pointer" style={{borderColor: booking.paymentMethod === 'transfer' ? '#2563eb' : '#d1d5db', backgroundColor: booking.paymentMethod === 'transfer' ? '#eff6ff' : 'white'}}>
                <input
                  type="radio"
                  name="payment"
                  value="transfer"
                  checked={booking.paymentMethod === 'transfer'}
                  onChange={e => handleChange('paymentMethod', e.target.value)}
                  className="mr-2"
                />
                <div>
                  <div className="font-semibold text-sm">🏦 Transfer Bank</div>
                  <div className="text-xs text-gray-500">Transfer manual ke rekening kami (akan dikonfirmasi)</div>
                </div>
              </label>

              <label className="flex items-center p-3 border-2 rounded cursor-pointer" style={{borderColor: booking.paymentMethod === 'cash' ? '#2563eb' : '#d1d5db', backgroundColor: booking.paymentMethod === 'cash' ? '#eff6ff' : 'white'}}>
                <input
                  type="radio"
                  name="payment"
                  value="cash"
                  checked={booking.paymentMethod === 'cash'}
                  onChange={e => handleChange('paymentMethod', e.target.value)}
                  className="mr-2"
                />
                <div>
                  <div className="font-semibold text-sm">💰 Bayar di Tempat</div>
                  <div className="text-xs text-gray-500">Bayar langsung saat layanan dimulai</div>
                </div>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* STEP 5: Review */}
      {step === 5 && selectedService && (
        <div>
          <h2 className="text-xl font-bold mb-4">Ringkasan Booking</h2>
          
          <div className="bg-gray-50 p-4 rounded-lg space-y-3 mb-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Layanan:</span>
              <span className="font-semibold">{selectedService.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Durasi:</span>
              <span className="font-semibold">{selectedService.duration_minutes} menit</span>
            </div>
            <div className="border-t pt-3 flex justify-between text-lg font-bold">
              <span>Total:</span>
              <span className="text-blue-600">Rp {selectedService.price.toLocaleString('id-ID')}</span>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg space-y-2 mb-4 text-sm">
            <div><strong>Tanggal:</strong> {booking.date}</div>
            <div><strong>Jam:</strong> {booking.time}</div>
            <div><strong>Kendaraan:</strong> {booking.carType} - {booking.carPlate}</div>
            <div><strong>Warna:</strong> {booking.carColor}</div>
            <div><strong>Nama:</strong> {booking.name}</div>
            <div><strong>Telepon:</strong> {booking.phone}</div>
            <div><strong>Email:</strong> {booking.email}</div>
            {booking.notes && <div><strong>Catatan:</strong> {booking.notes}</div>}
            <div><strong>Pembayaran:</strong> {
              booking.paymentMethod === 'transfer' ? 'Transfer Bank' :
              booking.paymentMethod === 'cash' ? 'Bayar di Tempat' :
              'Midtrans (Online)'
            }</div>
          </div>

          {booking.paymentMethod === 'snap' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-800 mb-4">
              ℹ️ Setelah klik Konfirmasi, Anda akan diarahkan ke halaman pembayaran Midtrans untuk menyelesaikan pembayaran dengan aman.
            </div>
          )}

          {paymentError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-800 mb-4">
              ⚠️ {paymentError}
            </div>
          )}
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex justify-between gap-4 pt-6 border-t">
        <button
          type="button"
          onClick={handlePrev}
          disabled={step === 1}
          className="px-6 py-2 border rounded text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Kembali
        </button>

        {step < 5 ? (
          <button
            type="button"
            onClick={handleNext}
            disabled={
              (step === 1 && !selectedService) ||
              (step === 2 && (!booking.date || !booking.time)) ||
              (step === 3 && !booking.carType) ||
              (step === 4 && (!booking.name || !booking.phone || !booking.email))
            }
            className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Lanjut
          </button>
        ) : (
          <button
            type="submit"
            disabled={submitting || isPaymentLoading}
            className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting || isPaymentLoading ? 'Memproses...' : '✓ Konfirmasi Booking'}
          </button>
        )}
      </div>
    </form>
  )
}
