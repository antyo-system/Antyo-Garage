import React, { useState, useEffect } from 'react'
import BookingForm from '../components/BookingForm'
import ServiceCard from '../components/ServiceCard'
import { getCategories, getServices } from '../lib/carwashApi'

interface Category {
  id: string
  name: string
  description: string
  display_order: number
}

interface Service {
  id: string
  category_id: string
  name: string
  description: string
  price: number
  duration_minutes: number
  vehicle_type: string
  size?: string
  display_order: number
  is_starting_price?: boolean
}

export default function Services(){
  const [categories, setCategories] = useState<Category[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('')
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null)
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch categories dan services
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const [catsData, servicesData] = await Promise.all([
          getCategories(),
          getServices()
        ])

        setCategories(catsData || [])
        setServices(servicesData || [])
        setError(null)

        // Set kategori pertama sebagai default
        if (catsData && catsData.length > 0) {
          setSelectedCategoryId(catsData[0].id)
        }
      } catch (err) {
        console.error('Error fetching data:', err)
        setError('Gagal memuat data layanan. Silakan refresh halaman.')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // Filter services berdasarkan kategori
  const filteredServices = selectedCategoryId
    ? services.filter(s => s.category_id === selectedCategoryId)
    : []

  function handleServiceClick(serviceId: string) {
    setSelectedServiceId(serviceId)
    setShowBookingForm(true)
    setTimeout(() => {
      document.getElementById('booking-section')?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Memuat layanan...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center max-w-md">
          <p className="text-red-800 font-semibold mb-4">❌ {error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700"
          >
            Refresh
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* SERVICES SECTION */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Layanan Kami</h1>
          <p className="text-gray-600">Pilih paket yang sesuai dengan kebutuhan kendaraan Anda</p>
        </div>

        {/* Category Tabs */}
        <div className="mb-8 overflow-x-auto pb-2">
          <div className="flex gap-2 min-w-min">
            {categories.map(category => (
              <button
                key={category.id}
                onClick={() => setSelectedCategoryId(category.id)}
                className={`px-6 py-3 rounded-lg font-medium transition-all whitespace-nowrap ${
                  selectedCategoryId === category.id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 border border-gray-300 hover:border-blue-600 hover:bg-blue-50'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid */}
        <div className="mb-12">
          {filteredServices.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.map(service => (
                <ServiceCard
                  key={service.id}
                  id={service.id}
                  name={service.name}
                  price={service.price}
                  duration={`${service.duration_minutes} menit`}
                  description={service.description}
                  features={[
                    service.vehicle_type === 'mobil' ? '🚗 Mobil' : '🏍️ Motor',
                    `⏱️ ${service.duration_minutes} menit`,
                    `💰 Rp ${service.price.toLocaleString('id-ID')}`,
                  ]}
                  onBookClick={() => handleServiceClick(service.id)}
                  isSelected={selectedServiceId === service.id}
                />
              ))}
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
              <p className="text-yellow-800">Tidak ada layanan di kategori ini</p>
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
          <p className="text-gray-700">
            💡 <strong>Tip:</strong> Pilih kategori dan paket layanan, lalu klik "Pilih Paket" untuk melanjutkan booking.
          </p>
        </div>
      </section>

      {/* BOOKING SECTION */}
      {showBookingForm && (
        <section id="booking-section" className="max-w-6xl mx-auto px-4 py-12 border-t">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Pesan Sekarang</h2>
            <p className="text-gray-600">
              {selectedServiceId
                ? `Lanjutkan booking untuk ${
                    services.find(s => s.id === selectedServiceId)?.name
                  }`
                : 'Isi formulir di bawah untuk memesan layanan kami'}
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-8">
            <BookingForm preSelectedService={selectedServiceId || undefined} />
          </div>
        </section>
      )}
    </div>
  )
}
