import React, { useState, useEffect } from 'react'
import { getServiceById, getAvailableTimeSlots, createBooking } from '../lib/carwashApi'
import { useMidtransPayment } from '../hooks/useMidtransPayment'

// Color Palette FINAL
const defaultColors = {
  base: '#FFFBDB',              // Off-white hangat
  text: '#000000',              // Heading
  textPrimary: 'rgba(0,0,0,0.85)', // Body text
  textLight: 'rgba(0,0,0,0.6)',    // Text sekunder
  accent: '#2E4057',            // CTA & interaction
  white: '#FFFFFF',             // Utility only
}

interface ColorPalette {
  base: string
  text: string
  textPrimary: string
  textLight: string
  accent: string
  white: string
}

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
  colors?: ColorPalette
}

export default function BookingForm({ preSelectedService, colors = defaultColors }: BookingFormProps){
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
    serverUrl: process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000'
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
    const now = new Date()
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    return endOfMonth.toISOString().split('T')[0]
  }

  if (loadingServices) {
    return (
      <div className="text-center py-8">
        <div 
          className="inline-block animate-spin rounded-full h-8 w-8 border-b-2"
          style={{ borderColor: colors.accent }}
        ></div>
        <p className="mt-2" style={{ color: colors.textLight }}>Memuat data layanan...</p>
      </div>
    )
  }

  if (submitMessage) {
    return (
      <div 
        className="p-8 rounded-2xl text-center"
        style={{ 
          backgroundColor: submitMessage.type === 'success' 
            ? 'rgba(34, 197, 94, 0.1)' 
            : 'rgba(239, 68, 68, 0.1)',
          border: submitMessage.type === 'success'
            ? '2px solid rgba(34, 197, 94, 0.3)'
            : '2px solid rgba(239, 68, 68, 0.3)'
        }}
      >
        <p 
          className="whitespace-pre-line"
          style={{ 
            color: submitMessage.type === 'success' ? '#166534' : '#DC2626'
          }}
        >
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
              className="flex-1 h-2 mx-1 rounded-full transition-colors"
              style={{ 
                backgroundColor: s <= step ? colors.accent : 'rgba(46,64,87,0.1)'
              }}
            />
          ))}
        </div>
        <div className="flex justify-between text-xs" style={{ color: colors.textLight }}>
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
          <h2 className="text-xl font-bold mb-4" style={{ color: colors.text }}>Layanan Terpilih</h2>
          {selectedService ? (
            <div 
              className="rounded-2xl p-5 mb-4"
              style={{ 
                backgroundColor: colors.white,
                border: '1px solid rgba(46,64,87,0.12)'
              }}
            >
              <div className="font-semibold text-lg" style={{ color: colors.text }}>{selectedService.name}</div>
              <div className="text-sm mt-1" style={{ color: colors.textLight }}>{selectedService.description}</div>
              <div className="mt-3 flex gap-6">
                <div>
                  <span style={{ color: colors.textLight }}>Harga:</span>
                  <div className="font-bold" style={{ color: colors.accent }}>Rp {selectedService.price.toLocaleString('id-ID')}</div>
                </div>
                <div>
                  <span style={{ color: colors.textLight }}>Durasi:</span>
                  <div className="font-bold" style={{ color: colors.text }}>{selectedService.duration_minutes} menit</div>
                </div>
              </div>
            </div>
          ) : (
            <p className="mb-4" style={{ color: '#DC2626' }}>Silakan pilih layanan di halaman sebelumnya</p>
          )}
          <p 
            className="text-sm p-4 rounded-xl"
            style={{ 
              backgroundColor: colors.white,
              color: colors.textPrimary,
              border: '1px solid rgba(46,64,87,0.12)'
            }}
          >
            ℹ️ Layanan yang Anda pilih sudah ditampilkan di atas.
          </p>
        </div>
      )}

      {/* STEP 2: Pilih Jadwal */}
      {step === 2 && (
        <div>
          <h2 className="text-xl font-bold mb-4" style={{ color: colors.text }}>Pilih Jadwal</h2>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>Tanggal</label>
            <input
              type="date"
              value={booking.date}
              onChange={e => handleChange('date', e.target.value)}
              min={getTodayDate()}
              max={getMaxDate()}
              required
              className="w-full rounded-xl px-4 py-3 transition-all focus:outline-none focus:ring-2"
              style={{ 
                border: `2px solid ${'rgba(46,64,87,0.1)'}`,
                backgroundColor: colors.base,
                color: colors.text
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = colors.accent}
              onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(46,64,87,0.1)'}
            />
          </div>

          {booking.date && (
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>Jam</label>
              {loadingSlots ? (
                <div className="text-center py-4">
                  <div 
                    className="inline-block animate-spin rounded-full h-6 w-6 border-b-2"
                    style={{ borderColor: colors.accent }}
                  ></div>
                  <p className="mt-2 text-sm" style={{ color: colors.textLight }}>Memuat jadwal tersedia...</p>
                </div>
              ) : timeSlots.length > 0 ? (
                <div className="grid grid-cols-4 gap-2">
                  {timeSlots.map(slot => (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={!slot.is_available}
                      onClick={() => handleChange('time', slot.time_start)}
                      className="p-3 text-sm rounded-xl transition-all"
                      style={{
                        backgroundColor: booking.time === slot.time_start 
                          ? colors.accent 
                          : slot.is_available 
                            ? colors.base 
                            : 'rgba(46,64,87,0.1)',
                        color: booking.time === slot.time_start 
                          ? colors.white 
                          : slot.is_available 
                            ? colors.text 
                            : colors.textLight,
                        border: `2px solid ${booking.time === slot.time_start ? colors.accent : 'rgba(46,64,87,0.1)'}`,
                        cursor: slot.is_available ? 'pointer' : 'not-allowed',
                        opacity: slot.is_available ? 1 : 0.6
                      }}
                    >
                      {slot.time_start}
                      {!slot.is_available && <div className="text-xs">Penuh</div>}
                    </button>
                  ))}
                </div>
              ) : (
                <p 
                  className="p-4 rounded-xl"
                  style={{ 
                    backgroundColor: 'rgba(46,64,87,0.1)',
                    color: colors.textPrimary
                  }}
                >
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
          <h2 className="text-xl font-bold mb-4" style={{ color: colors.text }}>Detail Kendaraan</h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>Tipe Kendaraan *</label>
            <select
              value={booking.carType}
              onChange={e => handleChange('carType', e.target.value)}
              required
              className="w-full rounded-xl px-4 py-3 transition-all focus:outline-none focus:ring-2"
              style={{ 
                border: `2px solid ${'rgba(46,64,87,0.1)'}`,
                backgroundColor: colors.base,
                color: colors.text
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = colors.accent}
              onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(46,64,87,0.1)'}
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
              <label className="block text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>Plat Nomor *</label>
              <input
                type="text"
                value={booking.carPlate}
                onChange={e => handleChange('carPlate', e.target.value.toUpperCase())}
                placeholder="AB 1234 CD"
                required
                className="w-full rounded-xl px-4 py-3 uppercase transition-all focus:outline-none focus:ring-2"
                style={{ 
                  border: `2px solid ${'rgba(46,64,87,0.1)'}`,
                  backgroundColor: colors.base,
                  color: colors.text
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = colors.accent}
                onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(46,64,87,0.1)'}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>Warna</label>
              <input
                type="text"
                value={booking.carColor}
                onChange={e => handleChange('carColor', e.target.value)}
                placeholder="Putih"
                className="w-full rounded-xl px-4 py-3 transition-all focus:outline-none focus:ring-2"
                style={{ 
                  border: `2px solid ${'rgba(46,64,87,0.1)'}`,
                  backgroundColor: colors.base,
                  color: colors.text
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = colors.accent}
                onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(46,64,87,0.1)'}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>Catatan Khusus</label>
            <textarea
              value={booking.notes}
              onChange={e => handleChange('notes', e.target.value)}
              placeholder="Misal: Ada kerusakan di... atau permintaan khusus..."
              rows={3}
              className="w-full rounded-xl px-4 py-3 text-sm transition-all focus:outline-none focus:ring-2"
              style={{ 
                border: `2px solid ${'rgba(46,64,87,0.1)'}`,
                backgroundColor: colors.base,
                color: colors.text
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = colors.accent}
              onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(46,64,87,0.1)'}
            />
          </div>
        </div>
      )}

      {/* STEP 4: Data Kontak */}
      {step === 4 && (
        <div>
          <h2 className="text-xl font-bold mb-4" style={{ color: colors.text }}>Data Kontak</h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>Nama Lengkap *</label>
            <input
              type="text"
              value={booking.name}
              onChange={e => handleChange('name', e.target.value)}
              required
              className="w-full rounded-xl px-4 py-3 transition-all focus:outline-none focus:ring-2"
              style={{ 
                border: `2px solid ${'rgba(46,64,87,0.1)'}`,
                backgroundColor: colors.base,
                color: colors.text
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = colors.accent}
              onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(46,64,87,0.1)'}
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>Nomor Telepon *</label>
            <input
              type="tel"
              value={booking.phone}
              onChange={e => handleChange('phone', e.target.value)}
              placeholder="0812345678"
              required
              className="w-full rounded-xl px-4 py-3 transition-all focus:outline-none focus:ring-2"
              style={{ 
                border: `2px solid ${'rgba(46,64,87,0.1)'}`,
                backgroundColor: colors.base,
                color: colors.text
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = colors.accent}
              onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(46,64,87,0.1)'}
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>Email *</label>
            <input
              type="email"
              value={booking.email}
              onChange={e => handleChange('email', e.target.value)}
              required
              className="w-full rounded-xl px-4 py-3 transition-all focus:outline-none focus:ring-2"
              style={{ 
                border: `2px solid ${'rgba(46,64,87,0.1)'}`,
                backgroundColor: colors.base,
                color: colors.text
              }}
              onFocus={(e) => e.currentTarget.style.borderColor = colors.accent}
              onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(46,64,87,0.1)'}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>Metode Pembayaran</label>
            <div className="space-y-2">
              <label 
                className="flex items-center p-4 rounded-xl cursor-pointer transition-all"
                style={{
                  border: `2px solid ${booking.paymentMethod === 'snap' ? colors.accent : 'rgba(46,64,87,0.1)'}`,
                  backgroundColor: booking.paymentMethod === 'snap' ? 'rgba(46,64,87,0.1)' : colors.base
                }}
              >
                <input
                  type="radio"
                  name="payment"
                  value="snap"
                  checked={booking.paymentMethod === 'snap'}
                  onChange={e => handleChange('paymentMethod', e.target.value)}
                  className="mr-3"
                  style={{ accentColor: colors.accent }}
                />
                <div>
                  <div className="font-semibold text-sm" style={{ color: colors.text }}>💳 Midtrans (Kartu Kredit, E-Wallet)</div>
                  <div className="text-xs" style={{ color: colors.textLight }}>Bayar online dengan Snap payment gateway (aman & terpercaya)</div>
                </div>
              </label>

              <label 
                className="flex items-center p-4 rounded-xl cursor-pointer transition-all"
                style={{
                  border: `2px solid ${booking.paymentMethod === 'transfer' ? colors.accent : 'rgba(46,64,87,0.1)'}`,
                  backgroundColor: booking.paymentMethod === 'transfer' ? 'rgba(46,64,87,0.1)' : colors.base
                }}
              >
                <input
                  type="radio"
                  name="payment"
                  value="transfer"
                  checked={booking.paymentMethod === 'transfer'}
                  onChange={e => handleChange('paymentMethod', e.target.value)}
                  className="mr-3"
                  style={{ accentColor: colors.accent }}
                />
                <div>
                  <div className="font-semibold text-sm" style={{ color: colors.text }}>🏦 Transfer Bank</div>
                  <div className="text-xs" style={{ color: colors.textLight }}>Transfer manual ke rekening kami (akan dikonfirmasi)</div>
                </div>
              </label>

              <label 
                className="flex items-center p-4 rounded-xl cursor-pointer transition-all"
                style={{
                  border: `2px solid ${booking.paymentMethod === 'cash' ? colors.accent : 'rgba(46,64,87,0.1)'}`,
                  backgroundColor: booking.paymentMethod === 'cash' ? 'rgba(46,64,87,0.1)' : colors.base
                }}
              >
                <input
                  type="radio"
                  name="payment"
                  value="cash"
                  checked={booking.paymentMethod === 'cash'}
                  onChange={e => handleChange('paymentMethod', e.target.value)}
                  className="mr-3"
                  style={{ accentColor: colors.accent }}
                />
                <div>
                  <div className="font-semibold text-sm" style={{ color: colors.text }}>💰 Bayar di Tempat</div>
                  <div className="text-xs" style={{ color: colors.textLight }}>Bayar langsung saat layanan dimulai</div>
                </div>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* STEP 5: Review */}
      {step === 5 && selectedService && (
        <div>
          <h2 className="text-xl font-bold mb-4" style={{ color: colors.text }}>Ringkasan Booking</h2>
          
          <div 
            className="p-5 rounded-2xl space-y-3 mb-4"
            style={{ backgroundColor: 'rgba(46,64,87,0.1)' }}
          >
            <div className="flex justify-between">
              <span style={{ color: colors.textLight }}>Layanan:</span>
              <span className="font-semibold" style={{ color: colors.text }}>{selectedService.name}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: colors.textLight }}>Durasi:</span>
              <span className="font-semibold" style={{ color: colors.text }}>{selectedService.duration_minutes} menit</span>
            </div>
            <div 
              className="pt-3 flex justify-between text-lg font-bold"
              style={{ borderTop: `1px solid ${colors.accent}` }}
            >
              <span style={{ color: colors.text }}>Total:</span>
              <span style={{ color: colors.accent }}>Rp {selectedService.price.toLocaleString('id-ID')}</span>
            </div>
          </div>

          <div 
            className="p-5 rounded-2xl space-y-2 mb-4 text-sm"
            style={{ 
              backgroundColor: 'rgba(46,64,87,0.1)',
              border: `1px solid ${colors.accent}`
            }}
          >
            <div><strong style={{ color: colors.text }}>Tanggal:</strong> <span style={{ color: colors.textPrimary }}>{booking.date}</span></div>
            <div><strong style={{ color: colors.text }}>Jam:</strong> <span style={{ color: colors.textPrimary }}>{booking.time}</span></div>
            <div><strong style={{ color: colors.text }}>Kendaraan:</strong> <span style={{ color: colors.textPrimary }}>{booking.carType} - {booking.carPlate}</span></div>
            <div><strong style={{ color: colors.text }}>Warna:</strong> <span style={{ color: colors.textPrimary }}>{booking.carColor}</span></div>
            <div><strong style={{ color: colors.text }}>Nama:</strong> <span style={{ color: colors.textPrimary }}>{booking.name}</span></div>
            <div><strong style={{ color: colors.text }}>Telepon:</strong> <span style={{ color: colors.textPrimary }}>{booking.phone}</span></div>
            <div><strong style={{ color: colors.text }}>Email:</strong> <span style={{ color: colors.textPrimary }}>{booking.email}</span></div>
            {booking.notes && <div><strong style={{ color: colors.text }}>Catatan:</strong> <span style={{ color: colors.textPrimary }}>{booking.notes}</span></div>}
            <div><strong style={{ color: colors.text }}>Pembayaran:</strong> <span style={{ color: colors.textPrimary }}>{
              booking.paymentMethod === 'transfer' ? 'Transfer Bank' :
              booking.paymentMethod === 'cash' ? 'Bayar di Tempat' :
              'Midtrans (Online)'
            }</span></div>
          </div>

          {booking.paymentMethod === 'snap' && (
            <div 
              className="rounded-xl p-4 text-xs mb-4"
              style={{ 
                backgroundColor: 'rgba(46,64,87,0.1)',
                border: `1px solid ${colors.accent}`,
                color: colors.textPrimary
              }}
            >
              ℹ️ Setelah klik Konfirmasi, Anda akan diarahkan ke halaman pembayaran Midtrans untuk menyelesaikan pembayaran dengan aman.
            </div>
          )}

          {paymentError && (
            <div 
              className="rounded-xl p-4 text-xs mb-4"
              style={{ 
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#DC2626'
              }}
            >
              ⚠️ {paymentError}
            </div>
          )}
        </div>
      )}

      {/* Navigation Buttons */}
      <div 
        className="flex justify-between gap-4 pt-6"
        style={{ borderTop: `1px solid ${'rgba(46,64,87,0.1)'}` }}
      >
        <button
          type="button"
          onClick={handlePrev}
          disabled={step === 1}
          className="px-6 py-3 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ 
            border: `2px solid ${'rgba(46,64,87,0.1)'}`,
            backgroundColor: 'transparent',
            color: colors.text
          }}
          onMouseEnter={(e) => {
            if (step !== 1) {
              e.currentTarget.style.backgroundColor = 'rgba(46,64,87,0.1)'
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent'
          }}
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
            className="px-6 py-3 rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ 
              backgroundColor: colors.accent,
              color: colors.white
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#1D2A3A'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = colors.accent
            }}
          >
            Lanjut
          </button>
        ) : (
          <button
            type="submit"
            disabled={submitting || isPaymentLoading}
            className="px-6 py-3 rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ 
              backgroundColor: '#16a34a',
              color: '#ffffff'
            }}
            onMouseEnter={(e) => {
              if (!submitting && !isPaymentLoading) {
                e.currentTarget.style.backgroundColor = '#15803d'
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#16a34a'
            }}
          >
            {submitting || isPaymentLoading ? 'Memproses...' : '✓ Konfirmasi Booking'}
          </button>
        )}
      </div>
    </form>
  )
}
