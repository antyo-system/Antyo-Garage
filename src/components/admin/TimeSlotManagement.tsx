import React, { useEffect, useMemo, useState } from 'react'
import { adminGetAllServices, adminGetTimeSlots, adminUpdateTimeSlot, adminGetAllCategories } from '../../lib/api'
import GenerateMonthButton from './GenerateMonthButton'
import TimeSlotList from './TimeSlotList'
import WalkInBookingForm from './WalkInBookingForm'

interface Service {
  id: string
  name: string
  price: number
  duration_minutes: number
  category_id?: string
}

interface Category {
  id: string
  name: string
  description: string
}

interface TimeSlot {
  id: string
  time_start: string
  time_end: string
  is_available: boolean
  max_concurrent_bookings: number
  booked_count?: number
}

interface Message {
  type: 'success' | 'error'
  text: string
}

interface MonthGenerationResult {
  success: boolean
  totalGenerated?: number
  results?: any[]
  error?: string
}

export default function TimeSlotManagement() {
  const [services, setServices] = useState<Service[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedServiceId, setSelectedServiceId] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<Message | null>(null)
  const [generatingMonth, setGeneratingMonth] = useState(false)
  const [monthGenerationResult, setMonthGenerationResult] = useState<MonthGenerationResult | null>(null)

  const selectedService = useMemo(
    () => services.find(service => service.id === selectedServiceId) || null,
    [services, selectedServiceId]
  )

  const availableSlots = useMemo(
    () =>
      slots.filter(slot => {
        const bookedCount = slot.booked_count || 0
        return slot.is_available && bookedCount < (slot.max_concurrent_bookings || 1)
      }),
    [slots]
  )

  useEffect(() => {
    const loadData = async () => {
      const [servicesData, categoriesData] = await Promise.all([
        adminGetAllServices(),
        adminGetAllCategories()
      ])
      setServices(servicesData)
      setCategories(categoriesData)
      if (servicesData.length > 0) setSelectedServiceId(servicesData[0].id)
    }

    loadData()
  }, [])

  useEffect(() => {
    const loadSlots = async () => {
      if (!selectedServiceId || !selectedDate) return
      setLoading(true)
      const data = await adminGetTimeSlots(selectedDate, selectedServiceId)
      setSlots(data)
      setLoading(false)
    }

    loadSlots()
  }, [selectedServiceId, selectedDate])

  const getTodayDate = () => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  }

  const getEndOfMonthDate = () => {
    const now = new Date()
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    return endOfMonth.toISOString().split('T')[0]
  }

  const handleToggleAvailability = async (slot: TimeSlot) => {
    setMessage(null)
    const updated = await adminUpdateTimeSlot(slot.id, { is_available: !slot.is_available })
    if (!updated) {
      setMessage({ type: 'error', text: 'Gagal update slot.' })
      return
    }

    const data = await adminGetTimeSlots(selectedDate, selectedServiceId)
    setSlots(data)
  }

  const handleMonthGenerationResult = (result: MonthGenerationResult) => {
    setMonthGenerationResult(result)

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

      <GenerateMonthButton
        isGenerating={generatingMonth}
        onGenerating={setGeneratingMonth}
        onResult={handleMonthGenerationResult}
      />

      {monthGenerationResult && monthGenerationResult.success && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="font-semibold text-blue-900 mb-2">
            ✓ Total slot berhasil dibuat: {monthGenerationResult.totalGenerated}
          </p>
          <details className="text-sm text-blue-800">
            <summary className="cursor-pointer font-medium">Lihat detail per tanggal</summary>
            <div className="mt-2 max-h-40 overflow-y-auto space-y-1 text-xs">
              {monthGenerationResult.results?.map((r: any, idx: number) => {
                const category = categories.find(c => c.id === r.categoryId)
                const categoryName = category?.name || r.categoryId || 'Unknown'
                return (
                  <div key={idx} className={r.status === 'success' ? 'text-green-700' : 'text-red-700'}>
                    {r.date} - {r.service} - {categoryName} [{r.durationMinutes} min]: {r.slotsCreated || 0} slot
                  </div>
                )
              })}
            </div>
          </details>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📅 Generate Slot Per Tanggal</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Layanan</label>
            <select
              value={selectedServiceId}
              onChange={e => setSelectedServiceId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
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
              className="w-full rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Daftar Slot</h3>
          <p className="text-sm text-gray-500">Tanggal: {selectedDate || '-'}</p>
        </div>
        <div className="p-6">
          <TimeSlotList slots={slots} loading={loading} selectedDate={selectedDate} onToggleAvailability={handleToggleAvailability} />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Langsung di Tempat</h3>
        <WalkInBookingForm
          availableSlots={availableSlots}
          selectedService={selectedService}
          onSubmit={async () => {
            const data = await adminGetTimeSlots(selectedDate, selectedServiceId)
            setSlots(data)
          }}
          onError={text => setMessage({ type: 'error', text })}
          onSuccess={text => setMessage({ type: 'success', text })}
        />
      </div>
    </div>
  )
}
