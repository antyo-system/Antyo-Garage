import React, { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { getPaymentStatus, getTransactionByOrderId, updatePaymentStatus } from '../lib/carwashApi'

interface PaymentDetails {
  status: 'pending' | 'success' | 'failed'
  amount: number
  orderId: string
  bookingCode: string
  message: string
}

export default function PaymentStatus() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [payment, setPayment] = useState<PaymentDetails | null>(null)
  const [error, setError] = useState<string | null>(null)

  const orderId = searchParams.get('order_id')
  const transactionId = searchParams.get('transaction_id')

  useEffect(() => {
    const checkPaymentStatus = async () => {
      try {
        if (!transactionId) {
          setError('Transaction ID tidak ditemukan')
          setLoading(false)
          return
        }

        // Check payment status from Midtrans
        const statusResult = await getPaymentStatus(transactionId)
        
        if (!statusResult.success) {
          setError('Gagal mengecek status pembayaran')
          setLoading(false)
          return
        }

        // Get transaction details from database
        let transactionData = null
        if (orderId) {
          transactionData = await getTransactionByOrderId(orderId)
        }

        // Update database with latest status
        if (statusResult.status && statusResult.status !== transactionData?.status) {
          await updatePaymentStatus(transactionId, statusResult.status)
        }

        setPayment({
          status: statusResult.status as 'pending' | 'success' | 'failed',
          amount: transactionData?.amount || 0,
          orderId: orderId || transactionId,
          bookingCode: orderId?.split('-')[0] || '',
          message: getPaymentMessage(statusResult.status || 'pending')
        })

        // Auto-refresh setiap 5 detik jika masih pending
        if (statusResult.status === 'pending') {
          const interval = setInterval(() => {
            checkPaymentStatus()
          }, 5000)
          return () => clearInterval(interval)
        }
      } catch (err) {
        console.error('Error checking payment:', err)
        setError(err instanceof Error ? err.message : 'Terjadi kesalahan')
      } finally {
        setLoading(false)
      }
    }

    checkPaymentStatus()
  }, [transactionId, orderId])

  function getPaymentMessage(status: string): string {
    switch (status) {
      case 'success':
        return 'Pembayaran berhasil! Pesanan Anda sedang diproses.'
      case 'pending':
        return 'Pembayaran sedang diproses. Mohon tunggu...'
      case 'failed':
        return 'Pembayaran gagal atau dibatalkan. Silakan coba lagi.'
      default:
        return 'Status pembayaran tidak diketahui'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Mengecek status pembayaran...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md">
          <div className="text-red-600 text-5xl mb-4">❌</div>
          <h1 className="text-2xl font-bold text-red-600 mb-2">Terjadi Kesalahan</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/booking')}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
          >
            Kembali ke Booking
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
        {/* Status Icon */}
        <div className="text-center mb-6">
          {payment?.status === 'success' ? (
            <div className="text-green-600 text-5xl mb-4">✓</div>
          ) : payment?.status === 'pending' ? (
            <div className="text-yellow-600 text-5xl mb-4">⏳</div>
          ) : (
            <div className="text-red-600 text-5xl mb-4">✕</div>
          )}
        </div>

        {/* Status Title */}
        <h1 className={`text-2xl font-bold text-center mb-2 ${
          payment?.status === 'success' ? 'text-green-600' :
          payment?.status === 'pending' ? 'text-yellow-600' :
          'text-red-600'
        }`}>
          {payment?.status === 'success' ? 'Pembayaran Sukses' :
           payment?.status === 'pending' ? 'Pembayaran Diproses' :
           'Pembayaran Gagal'}
        </h1>

        {/* Message */}
        <p className="text-gray-600 text-center mb-6">
          {payment?.message}
        </p>

        {/* Details */}
        {payment && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6 space-y-3">
            {payment.bookingCode && (
              <div>
                <p className="text-sm text-gray-600">Kode Pesanan</p>
                <p className="font-semibold text-lg">{payment.bookingCode}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-gray-600">Total Pembayaran</p>
              <p className="font-semibold text-lg">
                Rp {payment.amount.toLocaleString('id-ID')}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Order ID</p>
              <p className="font-mono text-sm">{payment.orderId}</p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          {payment?.status === 'success' && (
            <>
              <button
                onClick={() => navigate('/')}
                className="w-full bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700"
              >
                Kembali ke Beranda
              </button>
              <p className="text-sm text-center text-gray-600">
                Terima kasih telah booking! Tim kami akan menghubungi Anda segera.
              </p>
            </>
          )}

          {payment?.status === 'pending' && (
            <>
              <p className="text-sm text-center text-gray-600">
                Jangan tutup halaman ini. Kami sedang mengecek pembayaran Anda...
              </p>
              <button
                onClick={() => window.location.reload()}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
              >
                Refresh Status
              </button>
            </>
          )}

          {payment?.status === 'failed' && (
            <>
              <button
                onClick={() => navigate('/booking')}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
              >
                Coba Lagi
              </button>
              <button
                onClick={() => navigate('/')}
                className="w-full bg-gray-300 text-gray-800 py-2 px-4 rounded hover:bg-gray-400"
              >
                Kembali ke Beranda
              </button>
            </>
          )}
        </div>

        {/* Support */}
        <div className="mt-6 pt-6 border-t text-center">
          <p className="text-sm text-gray-600 mb-2">Butuh bantuan?</p>
          <p className="text-sm font-medium text-blue-600">
            📞 +62-XXX-XXXX-XXXX atau 💬 cs@iagaragewash.com
          </p>
        </div>
      </div>
    </div>
  )
}
