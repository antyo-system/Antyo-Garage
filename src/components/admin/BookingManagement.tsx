import React, { useState, useEffect } from 'react'
import { adminGetAllBookings, adminUpdateBookingStatus, getServiceById } from '../../lib/carwashApi'

interface Booking {
  id: string
  booking_code: string
  customer_name: string
  customer_email: string
  customer_phone: string
  service_id: string
  booking_status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  time_slot_id: string
  total_price: number
  created_at: string
  updated_at: string
  time_slots?: {
    booking_date: string
    time_start: string
    time_end: string
  }
}

interface Service {
  id: string
  name: string
  price: number
  duration_minutes: number
}

interface BookingWithService extends Booking {
  service_details?: Service
}

export default function BookingManagement() {
  const [bookings, setBookings] = useState<BookingWithService[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(0)
  const [totalBookings, setTotalBookings] = useState(0)
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newStatus, setNewStatus] = useState<string>('')

  const pageSize = 10

  useEffect(() => {
    fetchBookings()
  }, [page, filterStatus])

  async function fetchBookings() {
    try {
      setLoading(true)
      const { bookings: data, total } = await adminGetAllBookings(pageSize, page * pageSize)
      
      // Load service details untuk setiap booking
      const bookingsWithServices = await Promise.all(
        data.map(async (booking: Booking) => {
          const service = await getServiceById(booking.service_id)
          return {
            ...booking,
            service_details: service
          } as BookingWithService
        })
      )
      
      const filtered = filterStatus === 'all' 
        ? bookingsWithServices 
        : bookingsWithServices.filter(b => b.booking_status === filterStatus)
      
      setBookings(filtered)
      setTotalBookings(total)
      setError(null)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load bookings'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  async function handleStatusChange(bookingId: string, status: string) {
    try {
      await adminUpdateBookingStatus(bookingId, status as any)
      await fetchBookings()
      setEditingId(null)
      setNewStatus('')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update status'
      setError(msg)
    }
  }

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">📅 Manajemen Booking</h2>
        
        {/* Filter */}
        <div className="mb-4 flex gap-2">
          <button
            onClick={() => { setFilterStatus('all'); setPage(0) }}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filterStatus === 'all' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Semua
          </button>
          {['pending', 'confirmed', 'completed', 'cancelled'].map(status => (
            <button
              key={status}
              onClick={() => { setFilterStatus(status); setPage(0) }}
              className={`px-4 py-2 rounded-lg font-medium capitalize transition ${
                filterStatus === status 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="text-gray-600 mt-2">Loading bookings...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <p className="text-gray-600">No bookings found</p>
          </div>
        ) : (
          <div className="overflow-x-auto bg-white rounded-lg shadow">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Kode Booking</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Customer</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Layanan</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Tanggal</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Harga</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {bookings.map(booking => (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-mono text-gray-900">{booking.booking_code}</td>
                    <td className="px-6 py-4 text-sm">
                      <div className="font-medium text-gray-900">{booking.customer_name}</div>
                      <div className="text-gray-500 text-xs">{booking.customer_phone}</div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="font-medium text-gray-900">{booking.service_details?.name || 'N/A'}</div>
                      {booking.service_details && (
                        <div className="text-gray-500 text-xs">
                          {booking.service_details.duration_minutes} menit
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {booking.time_slots?.booking_date || '-'}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                      Rp {booking.total_price.toLocaleString('id-ID')}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {editingId === booking.id ? (
                        <select
                          value={newStatus}
                          onChange={(e) => setNewStatus(e.target.value)}
                          className="px-2 py-1 border rounded text-sm"
                        >
                          <option value="">Pilih Status</option>
                          {['pending', 'confirmed', 'completed', 'cancelled'].map(s => (
                            <option key={s} value={s} className="capitalize">{s}</option>
                          ))}
                        </select>
                      ) : (
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[booking.booking_status as keyof typeof statusColors]}`}>
                          {booking.booking_status}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {editingId === booking.id ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleStatusChange(booking.id, newStatus)}
                            className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                          >
                            Simpan
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1 bg-gray-400 text-white rounded text-sm hover:bg-gray-500"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingId(booking.id)
                            setNewStatus(booking.booking_status)
                          }}
                          className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                        >
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="mt-4 flex justify-between items-center">
          <p className="text-sm text-gray-600">
            Showing {page * pageSize + 1} - {Math.min((page + 1) * pageSize, totalBookings)} of {totalBookings}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(Math.max(0, page - 1))}
              disabled={page === 0}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => setPage(page + 1)}
              disabled={(page + 1) * pageSize >= totalBookings}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
