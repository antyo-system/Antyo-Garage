import React, { useMemo, useState } from 'react'
import { adminCreateWalkInBooking } from '../../lib/api/bookings'

interface TimeSlot {
  id: string
  time_start: string
  time_end: string
  is_available: boolean
  max_concurrent_bookings: number
  booked_count?: number
}

interface Service {
  id: string
  price: number
}

interface WalkInBookingFormProps {
  availableSlots: TimeSlot[]
  selectedService: Service | null
  onSubmit: () => void
  onError: (msg: string) => void
  onSuccess: (msg: string) => void
}

export default function WalkInBookingForm({
  availableSlots,
  selectedService,
  onSubmit,
  onError,
  onSuccess
}: WalkInBookingFormProps) {
  const [walkInSlotId, setWalkInSlotId] = useState('')
  const [walkInName, setWalkInName] = useState('')
  const [walkInPhone, setWalkInPhone] = useState('')
  const [walkInEmail, setWalkInEmail] = useState('')
  const [walkInVehicleType, setWalkInVehicleType] = useState('')
  const [walkInPlate, setWalkInPlate] = useState('')
  const [walkInColor, setWalkInColor] = useState('')
  const [walkInNotes, setWalkInNotes] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedService || !walkInSlotId) {
      onError('Pilih layanan dan slot terlebih dahulu.')
      return
    }
    if (!walkInName.trim() || !walkInPhone.trim() || !walkInEmail.trim()) {
      onError('Nama, telepon, dan email wajib diisi.')
      return
    }

    setLoading(true)
    const bookingResult = await adminCreateWalkInBooking({
      service_id: selectedService.id,
      time_slot_id: walkInSlotId,
      customer_name: walkInName.trim(),
      customer_phone: walkInPhone.trim(),
      customer_email: walkInEmail.trim().toLowerCase(),
      vehicle_type: walkInVehicleType.trim(),
      vehicle_plate: walkInPlate.trim(),
      vehicle_color: walkInColor.trim(),
      notes: walkInNotes.trim(),
      payment_method: 'cash',
      payment_status: 'paid',
      booking_status: 'confirmed',
      total_price: selectedService.price
    })

    setLoading(false)
    if (!bookingResult) {
      onError('Gagal membuat booking langsung.')
      return
    }

    setWalkInSlotId('')
    setWalkInName('')
    setWalkInPhone('')
    setWalkInEmail('')
    setWalkInVehicleType('')
    setWalkInPlate('')
    setWalkInColor('')
    setWalkInNotes('')
    onSuccess('Booking langsung berhasil dibuat.')
    onSubmit()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Slot Tersedia</label>
          <select
            value={walkInSlotId}
            onChange={e => setWalkInSlotId(e.target.value)}
            className="w-full rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
          >
            <option value="">Pilih slot</option>
            {availableSlots.map(slot => (
              <option key={slot.id} value={slot.id}>
                {slot.time_start} - {slot.time_end}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Nama Customer</label>
          <input
            type="text"
            value={walkInName}
            onChange={e => setWalkInName(e.target.value)}
            className="w-full rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
            placeholder="Nama customer"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Telepon</label>
          <input
            type="text"
            value={walkInPhone}
            onChange={e => setWalkInPhone(e.target.value)}
            className="w-full rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
            placeholder="08xxxxxxxxxx"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
          <input
            type="email"
            value={walkInEmail}
            onChange={e => setWalkInEmail(e.target.value)}
            className="w-full rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
            placeholder="nama@email.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Jenis Kendaraan</label>
          <input
            type="text"
            value={walkInVehicleType}
            onChange={e => setWalkInVehicleType(e.target.value)}
            className="w-full rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
            placeholder="mobil / motor"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Plat Nomor</label>
          <input
            type="text"
            value={walkInPlate}
            onChange={e => setWalkInPlate(e.target.value)}
            className="w-full rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
            placeholder="B 1234 XYZ"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Warna Kendaraan</label>
          <input
            type="text"
            value={walkInColor}
            onChange={e => setWalkInColor(e.target.value)}
            className="w-full rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
            placeholder="Hitam"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Catatan</label>
          <input
            type="text"
            value={walkInNotes}
            onChange={e => setWalkInNotes(e.target.value)}
            className="w-full rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
            placeholder="Catatan tambahan"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
        >
          Simpan Booking
        </button>
      </div>
    </form>
  )
}
