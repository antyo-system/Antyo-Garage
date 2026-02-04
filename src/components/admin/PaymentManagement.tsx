import React, { useState, useEffect } from 'react'
import { adminGetAllTransactions, adminUpdatePaymentStatus } from '../../lib/carwashApi'

interface Transaction {
  id: string
  booking_id: string
  order_id: string
  amount: number
  status: 'pending' | 'success' | 'failed' | 'expired'
  payment_method?: string
  created_at: string
  paid_at?: string
  bookings?: any
}

export default function PaymentManagement() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(0)
  const [totalTransactions, setTotalTransactions] = useState(0)
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newStatus, setNewStatus] = useState<string>('')

  const pageSize = 10

  useEffect(() => {
    fetchTransactions()
  }, [page, filterStatus])

  async function fetchTransactions() {
    try {
      setLoading(true)
      const { transactions: data, total } = await adminGetAllTransactions(pageSize, page * pageSize)
      
      const filtered = filterStatus === 'all' 
        ? data 
        : data.filter(t => t.status === filterStatus)
      
      setTransactions(filtered)
      setTotalTransactions(total)
      setError(null)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load transactions'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  async function handleStatusChange(transactionId: string, status: string) {
    try {
      await adminUpdatePaymentStatus(transactionId, status as any)
      await fetchTransactions()
      setEditingId(null)
      setNewStatus('')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update status'
      setError(msg)
    }
  }

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    success: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    expired: 'bg-gray-100 text-gray-800'
  }

  const getBookingCode = (transaction: Transaction) => {
    return transaction.bookings?.booking_code || '-'
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">💳 Manajemen Pembayaran</h2>
        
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
          {['pending', 'success', 'failed', 'expired'].map(status => (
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
            <p className="text-gray-600 mt-2">Loading transactions...</p>
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <p className="text-gray-600">No transactions found</p>
          </div>
        ) : (
          <div className="overflow-x-auto bg-white rounded-lg shadow">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Order ID</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Kode Booking</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Jumlah</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Metode</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Tanggal</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {transactions.map(transaction => (
                  <tr key={transaction.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-mono text-gray-900">{transaction.order_id}</td>
                    <td className="px-6 py-4 text-sm font-mono text-blue-600">{getBookingCode(transaction)}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                      Rp {transaction.amount.toLocaleString('id-ID')}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 capitalize">
                      {transaction.payment_method || '-'}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {editingId === transaction.id ? (
                        <select
                          value={newStatus}
                          onChange={(e) => setNewStatus(e.target.value)}
                          className="px-2 py-1 border rounded text-sm"
                        >
                          <option value="">Pilih Status</option>
                          {['pending', 'success', 'failed', 'expired'].map(s => (
                            <option key={s} value={s} className="capitalize">{s}</option>
                          ))}
                        </select>
                      ) : (
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[transaction.status as keyof typeof statusColors]}`}>
                          {transaction.status}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(transaction.created_at).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {editingId === transaction.id ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleStatusChange(transaction.id, newStatus)}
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
                            setEditingId(transaction.id)
                            setNewStatus(transaction.status)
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
            Showing {page * pageSize + 1} - {Math.min((page + 1) * pageSize, totalTransactions)} of {totalTransactions}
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
              disabled={(page + 1) * pageSize >= totalTransactions}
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
