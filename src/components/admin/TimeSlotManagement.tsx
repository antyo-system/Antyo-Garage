import React, { useEffect, useMemo, useState } from 'react'
import {
  adminCreateWalkInBooking,
  adminGenerateMonthTimeSlots,
  adminGetAllServices,
  adminGetTimeSlots,
  adminUpdateTimeSlot,
  generateTimeSlots
} from '../../lib/carwashApi'

interface Service {
  id: string
  name: string
  price: number
  duration_minutes: number
}

interface TimeSlot {
  id: string
  time_start: string
  time_end: string
  is_available: boolean
  max_concurrent_bookings: number
  booked_count?: number
}

export default function TimeSlotManagement() {
  const [services, setServices] = useState<Service[]>([])
  const [selectedServiceId, setSelectedServiceId] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const [walkInSlotId, setWalkInSlotId] = useState('')
  const [walkInName, setWalkInName] = useState('')
  const [walkInPhone, setWalkInPhone] = useState('')
  const [walkInEmail, setWalkInEmail] = useState('')
  const [walkInVehicleType, setWalkInVehicleType] = useState('')
  const [walkInPlate, setWalkInPlate] = useState('')
  const [walkInColor, setWalkInColor] = useState('')
  const [walkInNotes, setWalkInNotes] = useState('')
  const [generatingMonth, setGeneratingMonth] = useState(false)
  const [monthGenerationResult, setMonthGenerationResult] = useState<any>(null)

  useEffect(() => {
    const loadServices = async () => {
      const data = await adminGetAllServices()
      setServices(data)
      if (data.length > 0) setSelectedServiceId(data[0].id)
    }

    loadServices()
  }, [])

  useEffect(() => {
    const loadSlots = async () => {
      if (!selectedServiceId || !selectedDate) return
      setLoading(true)
      const data = await adminGetTimeSlots(selectedDate, selectedServiceId)
      setSlots(data as TimeSlot[])
      setLoading(false)
    }

    loadSlots()
  }, [selectedServiceId, selectedDate])

  const selectedService = useMemo(
    () => services.find(service => service.id === selectedServiceId) || null,
    [services, selectedServiceId]
  )

  function getTodayDate() {
    const today = new Date()
    return today.toISOString().split('T')[0]
  }

  function getEndOfMonthDate() {
    const now = new Date()
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    return endOfMonth.toISOString().split('T')[0]
  }

  async function handleGenerateSlots() {
    if (!selectedServiceId || !selectedDate) return
    setLoading(true)
    setMessage(null)

    const result = await generateTimeSlots(selectedDate, selectedServiceId)
    if (!result) {
      setMessage({ type: 'error', text: 'Gagal generate time slots untuk tanggal ini.' })
      setLoading(false)
      return
    }

    const data = await adminGetTimeSlots(selectedDate, selectedServiceId)
    setSlots(data as TimeSlot[])
    setMessage({ type: 'success', text: 'Time slots berhasil dibuat.' })
    setLoading(false)
  }

  async function handleGenerateMonthSlots() {
    setGeneratingMonth(true)
    setMessage(null)
    setMonthGenerationResult(null)

    const result = await adminGenerateMonthTimeSlots()
    setMonthGenerationResult(result)
    setGeneratingMonth(false)

    if (result.success) {
      setMessage({
        type: 'success',
        text: `Berhasil generate ${result.totalGenerated} slot untuk bulan ini.`
      })
    } else {
      setMessage({
        type: 'error',
        text: `Gagal generate slots: ${result.error}`
      })
    }
  }

  async function handleToggleAvailability(slot: TimeSlot) {
    setMessage(null)
    const updated = await adminUpdateTimeSlot(slot.id, { is_available: !slot.is_available })
    if (!updated) {
      setMessage({ type: 'error', text: 'Gagal update slot.' })
      return
    }

    const data = await adminGetTimeSlots(selectedDate, selectedServiceId)
    setSlots(data as TimeSlot[])
  }

  async function handleCreateWalkInBooking(e: React.FormEvent) {
    e.preventDefault()
    setMessage(null)

    if (!selectedService || !walkInSlotId) {
      setMessage({ type: 'error', text: 'Pilih layanan dan slot terlebih dahulu.' })
      return
    }

    if (!walkInName.trim() || !walkInPhone.trim() || !walkInEmail.trim()) {
      setMessage({ type: 'error', text: 'Nama, telepon, dan email wajib diisi.' })
      return
    }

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

    if (!bookingResult) {
      setMessage({ type: 'error', text: 'Gagal membuat booking langsung.' })
      return
    }

    const data = await adminGetTimeSlots(selectedDate, selectedServiceId)
    setSlots(data as TimeSlot[])
    setWalkInSlotId('')
    setWalkInName('')
    setWalkInPhone('')
    setWalkInEmail('')
    setWalkInVehicleType('')
    setWalkInPlate('')
    setWalkInColor('')
    setWalkInNotes('')
    setMessage({ type: 'success', text: 'Booking langsung berhasil dibuat.' })
  }

  const availableSlots = slots.filter(slot => {
    const bookedCount = slot.booked_count || 0
    return slot.is_available && bookedCount < (slot.max_concurrent_bookings || 1)
  })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">🗓️ Manajemen Time Slots</h2>
        <p className="text-sm text-gray-600">Generate dan kelola slot untuk bulan berjalan.</p>
      </div>

      {message && (
        <div
          className={`p-4 rounded-lg border ${
            message.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-700'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg shadow p-6">
        <h3 className="text-lg font-bold text-blue-900 mb-2">🚀 Generate Bulan Penuh</h3>
        <p className="text-sm text-blue-700 mb-4">
          Buat semua time slot untuk semua layanan untuk seluruh bulan berjalan secara otomatis.
        </p>
        <button
          onClick={handleGenerateMonthSlots}
          disabled={generatingMonth}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
        >
          {generatingMonth ? 'Sedang generate...' : '📅 Generate 1 Bulan Penuh'}
        </button>

        {monthGenerationResult && monthGenerationResult.success && (
          <div className="mt-4 p-4 bg-white rounded border border-blue-200">
            <p className="font-semibold text-blue-900 mb-2">
              ✓ Total slot berhasil dibuat: {monthGenerationResult.totalGenerated}
            </p>
            <details className="text-sm text-blue-800">
              <summary className="cursor-pointer font-medium">Lihat detail per tanggal</summary>
              <div className="mt-2 max-h-40 overflow-y-auto space-y-1 text-xs">
                {monthGenerationResult.results?.map((r: any, idx: number) => (
                  <div key={idx} className={r.status === 'success' ? 'text-green-700' : 'text-red-700'}>
                    {r.date} - {r.service}: {r.slotsCreated || 0} slot
                  </div>
                ))}
              </div>
            </details>
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📅 Generate Slot Per Tanggal</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Layanan</label>
            <select
              value={selectedServiceId}
              onChange={e => setSelectedServiceId(e.target.value)}
              className="w-full rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
            >
              {services.map(service => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal</label>
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              min={getTodayDate()}
              max={getEndOfMonthDate()}
              className="w-full rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleGenerateSlots}
              disabled={!selectedServiceId || !selectedDate || loading}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              Generate Slots
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Daftar Slot</h3>
          <p className="text-sm text-gray-500">Tanggal: {selectedDate || '-'}</p>
        </div>

        {loading ? (
          <div className="p-6 text-center text-gray-600">Memuat slots...</div>
        ) : slots.length === 0 ? (
          <div className="p-6 text-center text-gray-500">Belum ada slot untuk tanggal ini.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Jam</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Kapasitas</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {slots.map(slot => {
                  const bookedCount = slot.booked_count || 0
                  const isFull = bookedCount >= (slot.max_concurrent_bookings || 1)
                  return (
                    <tr key={slot.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {slot.time_start} - {slot.time_end}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {bookedCount}/{slot.max_concurrent_bookings}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            !slot.is_available || isFull
                              ? 'bg-red-100 text-red-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {!slot.is_available || isFull ? 'Penuh / Nonaktif' : 'Tersedia'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={() => handleToggleAvailability(slot)}
                          className={`px-3 py-1 rounded text-sm ${
                            slot.is_available
                              ? 'bg-red-600 text-white hover:bg-red-700'
                              : 'bg-green-600 text-white hover:bg-green-700'
                          }`}
                        >
                          {slot.is_available ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Langsung di Tempat</h3>
        <form onSubmit={handleCreateWalkInBooking} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Slot Tersedia</label>
              <select
                value={walkInSlotId}
                onChange={e => setWalkInSlotId(e.target.value)}
                className="w-full rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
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
                className="w-full rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Nama customer"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Telepon</label>
              <input
                type="text"
                value={walkInPhone}
                onChange={e => setWalkInPhone(e.target.value)}
                className="w-full rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                placeholder="08xxxxxxxxxx"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={walkInEmail}
                onChange={e => setWalkInEmail(e.target.value)}
                className="w-full rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                placeholder="nama@email.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Jenis Kendaraan</label>
              <input
                type="text"
                value={walkInVehicleType}
                onChange={e => setWalkInVehicleType(e.target.value)}
                className="w-full rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                placeholder="mobil / motor"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Plat Nomor</label>
              <input
                type="text"
                value={walkInPlate}
                onChange={e => setWalkInPlate(e.target.value)}
                className="w-full rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                placeholder="B 1234 XYZ"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Warna Kendaraan</label>
              <input
                type="text"
                value={walkInColor}
                onChange={e => setWalkInColor(e.target.value)}
                className="w-full rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Hitam"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Catatan</label>
              <input
                type="text"
                value={walkInNotes}
                onChange={e => setWalkInNotes(e.target.value)}
                className="w-full rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Catatan tambahan"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              disabled={loading}
            >
              Simpan Booking
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
