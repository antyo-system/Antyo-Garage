import React, { useState } from 'react'
import BeforeAfterSlider from '../components/BeforeAfterSlider'

interface GalleryItem {
  id: string
  title: string
  service: string
  before: string
  after: string
  description: string
  date: string
}

const GALLERY_DATA: GalleryItem[] = [
  {
    id: '1',
    title: 'Honda Civic - Basic Wash',
    service: 'Basic Wash',
    before: 'Sebelum Cuci',
    after: 'Sesudah Cuci',
    description: 'Mobil yang kotor terlihat mengkilap setelah perawatan basic wash kami. Hasil cuci yang sempurna dengan tim profesional.',
    date: '2026-01-28',
  },
  {
    id: '2',
    title: 'Toyota Avanza - Premium Wash',
    service: 'Premium Wash',
    before: 'Sebelum Premium Wash',
    after: 'Sesudah Premium Wash',
    description: 'Terlihat perbedaan signifikan setelah treatment premium dengan waxing dan coating berkualitas tinggi.',
    date: '2026-01-25',
  },
  {
    id: '3',
    title: 'Daihatsu Xenia - Detailing',
    service: 'Detailing',
    before: 'Sebelum Detailing',
    after: 'Sesudah Detailing',
    description: 'Mobil terlihat seperti baru dengan perawatan detailing profesional. Pembersihan menyeluruh hingga detail terkecil.',
    date: '2026-01-22',
  },
  {
    id: '4',
    title: 'Suzuki Ertiga - Full Service',
    service: 'Full Service',
    before: 'Sebelum Full Service',
    after: 'Sesudah Full Service',
    description: 'Transformasi total dengan paket full service. Interior dan exterior mendapat perawatan maksimal dan harum yang tahan lama.',
    date: '2026-01-20',
  },
  {
    id: '5',
    title: 'Mitsubishi Pajero - Detailing',
    service: 'Detailing',
    before: 'Sebelum Detailing',
    after: 'Sesudah Detailing',
    description: 'SUV besar ini mendapat perhatian khusus dengan engine bay cleaning dan protective coating yang sempurna.',
    date: '2026-01-18',
  },
  {
    id: '6',
    title: 'Yamaha Nmax - Basic Wash',
    service: 'Basic Wash',
    before: 'Sebelum Cuci',
    after: 'Sesudah Cuci',
    description: 'Motor yang dulunya kusam kini bersinar. Hasil cuci yang rapi dan terlihat seperti baru keluar dari dealer.',
    date: '2026-01-15',
  },
]

export default function Gallery(){
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null)

  const services = Array.from(new Set(GALLERY_DATA.map(item => item.service)))
  
  const filteredData = selectedFilter
    ? GALLERY_DATA.filter(item => item.service === selectedFilter)
    : GALLERY_DATA

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Galeri Hasil Kerja</h1>
          <p className="text-gray-600">
            Lihat transformasi mobil Anda dengan layanan carwash profesional kami. Geser slider untuk melihat perbedaan sebelum dan sesudah.
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="mb-8 flex flex-wrap gap-3">
          <button
            onClick={() => setSelectedFilter(null)}
            className={`px-6 py-2 rounded-full font-medium transition-all ${
              selectedFilter === null
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:border-blue-600'
            }`}
          >
            Semua
          </button>
          {services.map(service => (
            <button
              key={service}
              onClick={() => setSelectedFilter(service)}
              className={`px-6 py-2 rounded-full font-medium transition-all ${
                selectedFilter === service
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:border-blue-600'
              }`}
            >
              {service}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredData.map(item => (
            <div key={item.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
              {/* Before-After Slider */}
              <div className="p-4">
                <BeforeAfterSlider
                  before={item.before}
                  after={item.after}
                  title={item.title}
                />
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-bold text-gray-900">{item.title}</h3>
                  <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full">
                    {item.service}
                  </span>
                </div>

                <p className="text-gray-600 text-sm mb-4">{item.description}</p>

                <div className="pt-4 border-t border-gray-200">
                  <div className="text-xs text-gray-500">
                    📅 {new Date(item.date).toLocaleDateString('id-ID', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Info Box */}
        <div className="mt-12 bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
          <h3 className="text-xl font-bold text-gray-900 mb-2">Tertarik dengan Hasil Kami?</h3>
          <p className="text-gray-700 mb-4">
            Biarkan kami memberikan hasil yang sama untuk kendaraan Anda. Pesan layanan kami sekarang dan rasakan perbedaannya!
          </p>
          <a
            href="/services"
            className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Pesan Sekarang
          </a>
        </div>
      </section>
    </div>
  )
}
