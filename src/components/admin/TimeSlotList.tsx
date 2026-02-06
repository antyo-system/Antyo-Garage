import React from 'react'

interface TimeSlot {
  id: string
  time_start: string
  time_end: string
  is_available: boolean
  max_concurrent_bookings: number
  booked_count?: number
}

interface TimeSlotListProps {
  slots: TimeSlot[]
  loading: boolean
  selectedDate: string
  onToggleAvailability: (slot: TimeSlot) => void
}

export default function TimeSlotList({ slots, loading, selectedDate, onToggleAvailability }: TimeSlotListProps) {
  if (loading) {
    return <div className="p-6 text-center text-gray-600">Memuat slots...</div>
  }

  if (slots.length === 0) {
    return <div className="p-6 text-center text-gray-500">Belum ada slot untuk tanggal ini.</div>
  }

  return (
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
                      !slot.is_available || isFull ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                    }`}
                  >
                    {!slot.is_available || isFull ? 'Penuh / Nonaktif' : 'Tersedia'}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">
                  <button
                    onClick={() => onToggleAvailability(slot)}
                    className={`px-3 py-1 rounded text-sm ${
                      slot.is_available ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-green-600 text-white hover:bg-green-700'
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
  )
}
