import React from 'react'
import { Link } from 'react-router-dom'

export default function DashboardAdmin() {
  return (
    <div className="max-w-5xl mx-auto py-8">
      <div className="bg-white rounded-xl shadow p-6 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Admin</h1>
        <p className="text-gray-600 mt-2">
          Kelola layanan, booking, dan pembayaran di sini.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900">Kelola Booking</h2>
          <p className="text-gray-600 mt-2">Pantau dan proses semua booking dari user.</p>
          <Link
            to="/booking"
            className="inline-block mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Lihat Booking
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900">Status Pembayaran</h2>
          <p className="text-gray-600 mt-2">Kelola status pembayaran dan transaksi.</p>
          <Link
            to="/payment-status"
            className="inline-block mt-4 border border-blue-600 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50"
          >
            Kelola Pembayaran
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900">Kelola Layanan</h2>
          <p className="text-gray-600 mt-2">Edit dan kelola daftar layanan carwash.</p>
          <Link
            to="/services"
            className="inline-block mt-4 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50"
          >
            Kelola Layanan
          </Link>
        </div>
      </div>
    </div>
  )
}
