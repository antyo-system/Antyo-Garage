import React, { useState, useEffect, useRef } from 'react'
import BookingForm from '../components/BookingForm'
import ServiceCard from '../components/ServiceCard'
import { getCategories, getServices } from '../lib/carwashApi'
import { Star, Users, Clock, CheckCircle, TrendingUp, Award, Sparkles, ThumbsUp } from 'lucide-react'

// Color Palette FINAL
const colors = {
  base: '#FFFBDB',              // Off-white hangat
  text: '#000000',              // Heading
  textPrimary: 'rgba(0,0,0,0.85)', // Body text
  textLight: 'rgba(0,0,0,0.6)',    // Text sekunder
  accent: '#2E4057',            // CTA & interaction
  white: '#FFFFFF',             // Utility only
}

// Best Deal / Recommended Services IDs
const BEST_DEAL_IDS = ['carwash_small_medium', 'paket_ekonomis_mobil_kecil', 'paket_premium_mobil_kecil']

// Social proof stats
const stats = [
  { icon: <Users size={24} />, value: '12,500+', label: 'Pelanggan Puas' },
  { icon: <CheckCircle size={24} />, value: '25,000+', label: 'Order Selesai' },
  { icon: <Star size={24} />, value: '4.9', label: 'Rating' },
  { icon: <Clock size={24} />, value: '5+', label: 'Tahun Pengalaman' },
]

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
  const tabsRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  // Check scroll position for arrows
  const checkScroll = () => {
    if (tabsRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = tabsRef.current
      setCanScrollLeft(scrollLeft > 0)
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10)
    }
  }

  useEffect(() => {
    checkScroll()
    window.addEventListener('resize', checkScroll)
    return () => window.removeEventListener('resize', checkScroll)
  }, [categories])

  const scrollTabs = (direction: 'left' | 'right') => {
    if (tabsRef.current) {
      const scrollAmount = 200
      tabsRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      })
    }
  }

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
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: colors.base }}
      >
        <div className="text-center">
          <div 
            className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 mb-4"
            style={{ borderColor: colors.accent }}
          ></div>
          <p style={{ color: colors.textLight }}>Memuat layanan...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: colors.base }}
      >
        <div 
          className="rounded-2xl p-8 text-center max-w-md border-2"
          style={{ 
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            borderColor: 'rgba(239, 68, 68, 0.3)'
          }}
        >
          <p className="font-semibold mb-4" style={{ color: '#DC2626' }}>❌ {error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 rounded-full font-semibold transition-all hover:scale-105"
            style={{ 
              backgroundColor: colors.accent,
              color: colors.base
            }}
          >
            Refresh
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.base }}>
      {/* HERO SECTION WITH SOCIAL PROOF */}
      <section 
        className="relative py-12 px-6"
        style={{ 
          background: `linear-gradient(135deg, ${colors.accent} 0%, #1a2a3a 100%)`
        }}
      >
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 
              className="text-4xl md:text-5xl font-bold mb-3"
              style={{ color: colors.white }}
            >
              Reservasi Layanan
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '1.1rem' }}>
              Pilih paket yang sesuai dengan kebutuhan kendaraan Anda
            </p>
          </div>

          {/* Social Proof Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat, idx) => (
              <div 
                key={idx}
                className="rounded-2xl p-4 text-center transition-all hover:scale-105"
                style={{ 
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.15)'
                }}
              >
                <div className="flex justify-center mb-2" style={{ color: colors.base }}>
                  {stat.icon}
                </div>
                <div className="text-2xl md:text-3xl font-bold" style={{ color: colors.white }}>
                  {stat.value}
                </div>
                <div className="text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BEST DEAL / RECOMMENDATION SECTION */}
      <section className="max-w-6xl mx-auto px-6 py-10">
        <div 
          className="rounded-3xl p-6 md:p-8 relative overflow-hidden"
          style={{ 
            backgroundColor: colors.white,
            border: '2px solid rgba(46,64,87,0.15)',
            boxShadow: '0 4px 20px rgba(46,64,87,0.1)'
          }}
        >
          {/* Decorative Elements */}
          <div 
            className="absolute -top-20 -right-20 w-40 h-40 rounded-full opacity-10"
            style={{ backgroundColor: colors.accent }}
          />
          <div 
            className="absolute -bottom-10 -left-10 w-24 h-24 rounded-full opacity-10"
            style={{ backgroundColor: colors.accent }}
          />

          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'rgba(46,64,87,0.1)' }}
            >
              <Award size={24} style={{ color: colors.accent }} />
            </div>
            <div>
              <h2 
                className="text-2xl md:text-3xl font-bold flex items-center gap-2"
                style={{ color: colors.text }}
              >
                Rekomendasi Kami
                <span 
                  className="text-xs px-2 py-1 rounded-full font-medium"
                  style={{ 
                    backgroundColor: '#10B981',
                    color: colors.white
                  }}
                >
                  BEST DEAL
                </span>
              </h2>
              <p style={{ color: colors.textLight }}>
                Bingung pilih? Coba paket favorit pelanggan kami!
              </p>
            </div>
          </div>

          {/* Best Deal Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {services
              .filter(s => BEST_DEAL_IDS.includes(s.id) || s.name.toLowerCase().includes('premium') || s.name.toLowerCase().includes('ekonomis'))
              .slice(0, 3)
              .map((service, idx) => (
                <div 
                  key={service.id}
                  className="relative rounded-2xl p-5 transition-all hover:shadow-lg cursor-pointer group"
                  style={{ 
                    backgroundColor: idx === 1 ? colors.accent : colors.base,
                    border: idx === 1 ? 'none' : '1px solid rgba(46,64,87,0.15)'
                  }}
                  onClick={() => handleServiceClick(service.id)}
                >
                  {/* Popular Badge */}
                  {idx === 1 && (
                    <div 
                      className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold flex items-center gap-1"
                      style={{ 
                        backgroundColor: '#F59E0B',
                        color: colors.white
                      }}
                    >
                      <TrendingUp size={12} />
                      PALING LARIS
                    </div>
                  )}

                  {/* Service Icon */}
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-3"
                    style={{ 
                      backgroundColor: idx === 1 ? 'rgba(255,255,255,0.2)' : 'rgba(46,64,87,0.1)'
                    }}
                  >
                    {idx === 0 && <Sparkles size={24} style={{ color: idx === 1 ? colors.white : colors.accent }} />}
                    {idx === 1 && <Award size={24} style={{ color: colors.white }} />}
                    {idx === 2 && <ThumbsUp size={24} style={{ color: colors.accent }} />}
                  </div>

                  <h3 
                    className="text-lg font-bold mb-1"
                    style={{ color: idx === 1 ? colors.white : colors.text }}
                  >
                    {service.name}
                  </h3>
                  <p 
                    className="text-sm mb-3 line-clamp-2"
                    style={{ color: idx === 1 ? 'rgba(255,255,255,0.8)' : colors.textLight }}
                  >
                    {service.description}
                  </p>

                  {/* Price & Duration */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div 
                        className="text-xl font-bold"
                        style={{ color: idx === 1 ? colors.base : colors.accent }}
                      >
                        Rp {service.price.toLocaleString('id-ID')}
                      </div>
                      <div 
                        className="text-xs flex items-center gap-1"
                        style={{ color: idx === 1 ? 'rgba(255,255,255,0.7)' : colors.textLight }}
                      >
                        <Clock size={12} />
                        {service.duration_minutes} menit
                      </div>
                    </div>
                    <button 
                      className="px-4 py-2 rounded-lg text-sm font-semibold transition-all group-hover:scale-105"
                      style={{ 
                        backgroundColor: idx === 1 ? colors.base : colors.accent,
                        color: idx === 1 ? colors.accent : colors.white
                      }}
                    >
                      Pilih
                    </button>
                  </div>
                </div>
              ))}
          </div>

          {/* Quick Help */}
          <div 
            className="mt-6 p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4"
            style={{ 
              backgroundColor: 'rgba(46,64,87,0.05)',
              border: '1px dashed rgba(46,64,87,0.2)'
            }}
          >
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)' }}
              >
                <CheckCircle size={20} style={{ color: '#10B981' }} />
              </div>
              <div>
                <p className="font-semibold text-sm" style={{ color: colors.text }}>
                  Masih bingung memilih layanan?
                </p>
                <p className="text-xs" style={{ color: colors.textLight }}>
                  Hubungi kami untuk konsultasi gratis via WhatsApp
                </p>
              </div>
            </div>
            <a 
              href="https://wa.me/6281234567890"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl font-semibold text-sm transition-all hover:scale-105 flex items-center gap-2 whitespace-nowrap"
              style={{ 
                backgroundColor: '#25D366',
                color: colors.white
              }}
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Chat Admin
            </a>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        {/* Section Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h2 
              className="text-3xl md:text-4xl font-bold mb-2"
              style={{ color: colors.text }}
            >
              Semua Layanan
            </h2>
            <p style={{ color: colors.textLight }}>
              Pilih kategori untuk melihat detail layanan
            </p>
          </div>
          <div 
            className="flex items-center gap-2 px-4 py-2 rounded-xl"
            style={{ 
              backgroundColor: colors.white,
              border: '1px solid rgba(46,64,87,0.1)'
            }}
          >
            <CheckCircle size={18} style={{ color: '#10B981' }} />
            <span className="text-sm" style={{ color: colors.textPrimary }}>
              <strong>{services.length}</strong> layanan tersedia
            </span>
          </div>
        </div>

        {/* Category Tabs with Scroll Arrows */}
        <div className="mb-10 relative">
          {/* Left Arrow */}
          {canScrollLeft && (
            <button
              onClick={() => scrollTabs('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{ 
                backgroundColor: colors.base,
                color: colors.text,
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
              }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}

          {/* Tabs Container */}
          <div 
            ref={tabsRef}
            onScroll={checkScroll}
            className="overflow-x-auto scrollbar-hide pb-2 px-12"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            <div className="flex gap-3 min-w-min">
              {categories.map(category => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategoryId(category.id)}
                  className="px-6 py-3 rounded-full font-medium transition-all whitespace-nowrap"
                  style={{
                    backgroundColor: selectedCategoryId === category.id ? colors.accent : colors.white,
                    color: selectedCategoryId === category.id ? colors.white : colors.text,
                    border: selectedCategoryId === category.id ? 'none' : '1px solid rgba(46,64,87,0.15)',
                    boxShadow: selectedCategoryId === category.id ? 'none' : '0 1px 4px rgba(46,64,87,0.08)'
                  }}
                  onMouseEnter={(e) => {
                    if (selectedCategoryId !== category.id) {
                      e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.8)'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedCategoryId !== category.id) {
                      e.currentTarget.style.backgroundColor = colors.white
                    }
                  }}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>

          {/* Right Arrow */}
          {canScrollRight && (
            <button
              onClick={() => scrollTabs('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{ 
                backgroundColor: colors.base,
                color: colors.text,
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
              }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}

          {/* Scroll Progress Bar */}
          <div 
            className="mt-4 mx-auto max-w-md h-1 rounded-full overflow-hidden"
            style={{ backgroundColor: 'rgba(46,64,87,0.1)' }}
          >
            <div 
              className="h-full rounded-full transition-all"
              style={{ 
                backgroundColor: colors.accent,
                width: tabsRef.current 
                  ? `${((tabsRef.current.scrollLeft + tabsRef.current.clientWidth) / tabsRef.current.scrollWidth) * 100}%`
                  : '30%'
              }}
            />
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
                  duration={service.duration_minutes}
                  description={service.description}
                  vehicleType={service.vehicle_type}
                  onBookClick={() => handleServiceClick(service.id)}
                  isSelected={selectedServiceId === service.id}
                  colors={colors}
                />
              ))}
            </div>
          ) : (
            <div 
              className="rounded-2xl p-8 text-center"
              style={{ 
                backgroundColor: 'rgba(46,64,87,0.08)',
                border: `1px solid ${colors.accent}`
              }}
            >
              <p style={{ color: colors.textPrimary }}>Tidak ada layanan di kategori ini</p>
            </div>
          )}
        </div>

        {/* Info Box */}
        <div 
          className="rounded-2xl p-6 text-center"
          style={{ 
            backgroundColor: colors.white,
            border: '1px solid rgba(46,64,87,0.12)',
            boxShadow: '0 2px 10px rgba(46,64,87,0.05)'
          }}
        >
          <p style={{ color: colors.textPrimary }}>
            💡 <strong>Tip:</strong> Pilih kategori dan paket layanan, lalu klik "Pilih Paket" untuk melanjutkan booking.
          </p>
        </div>
      </section>

      {/* BOOKING SECTION */}
      {showBookingForm && (
        <section 
          id="booking-section" 
          className="max-w-6xl mx-auto px-6 py-16"
          style={{ borderTop: '1px solid rgba(46,64,87,0.15)' }}
        >
          <div className="mb-10">
            <h2 
              className="text-3xl md:text-4xl font-bold mb-3"
              style={{ color: colors.text }}
            >
              Pesan Sekarang
            </h2>
            <p style={{ color: colors.textLight }}>
              {selectedServiceId
                ? `Lanjutkan booking untuk ${
                    services.find(s => s.id === selectedServiceId)?.name
                  }`
                : 'Isi formulir di bawah untuk memesan layanan kami'}
            </p>
          </div>

          <div 
            className="rounded-3xl shadow-xl p-8"
            style={{ 
              backgroundColor: colors.white,
              border: '1px solid rgba(46,64,87,0.12)'
            }}
          >
            <BookingForm preSelectedService={selectedServiceId || undefined} colors={colors} />
          </div>
        </section>
      )}
    </div>
  )
}
