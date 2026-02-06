import React, { useState } from 'react'
import BookingManagement from '../components/admin/BookingManagement'
import PaymentManagement from '../components/admin/PaymentManagement'
import ServiceManagement from '../components/admin/ServiceManagement'
import TimeSlotManagement from '../components/admin/TimeSlotManagement'

export default function DashboardAdmin() {
  const [activeTab, setActiveTab] = useState<'bookings' | 'payments' | 'services' | 'slots'>('bookings')

  const tabs = [
    { id: 'bookings', label: '📅 Booking', icon: '📅' },
    { id: 'slots', label: '🗓️ Slot', icon: '🗓️' },
    { id: 'payments', label: '💳 Pembayaran', icon: '💳' },
    { id: 'services', label: '🔧 Layanan', icon: '🔧' }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">🎛️ CMS Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Kelola booking, pembayaran, dan layanan carwash</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-8">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-2 border-b-2 font-medium transition ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'bookings' && <BookingManagement />}
        {activeTab === 'slots' && <TimeSlotManagement />}
        {activeTab === 'payments' && <PaymentManagement />}
        {activeTab === 'services' && <ServiceManagement />}
      </div>
    </div>
  )
}
