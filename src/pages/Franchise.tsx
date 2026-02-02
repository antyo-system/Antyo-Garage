import React from 'react'
import { CheckCircle, TrendingUp, Users, Award } from 'lucide-react'

const Franchise = () => {
  const benefits = [
    {
      icon: <TrendingUp size={32} className="text-blue-600" />,
      title: 'Potensi Keuntungan Tinggi',
      description: 'Investasi dengan ROI yang menarik dan pertumbuhan bisnis yang terukur'
    },
    {
      icon: <Award size={32} className="text-blue-600" />,
      title: 'Brand Terkenal',
      description: 'Gunakan brand IA Garage yang sudah terpercaya di pasar'
    },
    {
      icon: <Users size={32} className="text-blue-600" />,
      title: 'Support Penuh',
      description: 'Tim support yang siap membantu dalam marketing dan operasional'
    },
    {
      icon: <CheckCircle size={32} className="text-blue-600" />,
      title: 'Training Komprehensif',
      description: 'Pelatihan lengkap dari operasional hingga customer service'
    },
  ]

  const requirements = [
    'Modal investasi minimal Rp 100 juta',
    'Lokasi strategis dengan lalu lintas tinggi',
    'Komitmen jangka panjang (minimal 5 tahun)',
    'Kesediaan mengikuti standar brand IA Garage',
    'Tim penuh atau minimal 1 manager berpengalaman',
  ]

  const franchisePackages = [
    {
      name: 'Paket Starter',
      price: 'Rp 100 - 150 Juta',
      includes: [
        '2-3 bay carwash',
        'Basic equipment',
        'Training 1 bulan',
        'Marketing kit',
        'Support 1 tahun'
      ]
    },
    {
      name: 'Paket Professional',
      price: 'Rp 150 - 250 Juta',
      includes: [
        '4-5 bay carwash',
        'Premium equipment',
        'Training 2 bulan',
        'Digital marketing',
        'Support 2 tahun',
        'Grand opening support'
      ],
      featured: true
    },
    {
      name: 'Paket Premium',
      price: 'Rp 250+ Juta',
      includes: [
        '6+ bay carwash',
        'Full premium equipment',
        'Training 3 bulan',
        'Full marketing campaign',
        'Support unlimited',
        'Exclusive territory',
        'Dedicated manager'
      ]
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h1 className="text-5xl font-bold mb-4">Bergabunglah dengan IA Garage</h1>
          <p className="text-xl text-blue-100">
            Peluang bisnis menguntungkan di industri carwash yang terus berkembang
          </p>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">Keuntungan Menjadi Franchisee</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((benefit, idx) => (
            <div key={idx} className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow">
              <div className="mb-4">{benefit.icon}</div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{benefit.title}</h3>
              <p className="text-gray-600 text-sm">{benefit.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Packages Section */}
      <section className="bg-white py-12">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Paket Franchise</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {franchisePackages.map((pkg, idx) => (
              <div
                key={idx}
                className={`rounded-lg shadow-lg overflow-hidden transition-transform hover:scale-105 ${
                  pkg.featured ? 'ring-2 ring-blue-600 md:scale-105' : ''
                }`}
              >
                {pkg.featured && (
                  <div className="bg-blue-600 text-white py-2 text-center font-bold">
                    ⭐ PALING POPULER
                  </div>
                )}
                <div className={`p-6 ${pkg.featured ? 'bg-blue-50' : 'bg-white'}`}>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{pkg.name}</h3>
                  <p className="text-3xl font-bold text-blue-600 mb-6">{pkg.price}</p>

                  <div className="space-y-3 mb-6">
                    {pkg.includes.map((item, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <CheckCircle size={20} className="text-green-500 flex-shrink-0" />
                        <span className="text-gray-700 text-sm">{item}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    className={`w-full py-3 rounded-lg font-semibold transition-colors ${
                      pkg.featured
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                    }`}
                  >
                    Hubungi Kami
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Requirements Section */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">Syarat & Ketentuan</h2>
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="space-y-3">
            {requirements.map((req, idx) => (
              <div key={idx} className="flex items-start gap-4">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold">
                  {idx + 1}
                </div>
                <p className="text-gray-700 pt-0.5">{req}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-blue-50 py-12">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Proses Bergabung</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { step: 1, title: 'Konsultasi', desc: 'Diskusi potensi bisnis Anda' },
              { step: 2, title: 'Evaluasi', desc: 'Review kelayakan lokasi & modal' },
              { step: 3, title: 'Perjanjian', desc: 'Finalisasi kontrak franchise' },
              { step: 4, title: 'Setup', desc: 'Instalasi & training penuh' },
            ].map((item) => (
              <div key={item.step} className="relative">
                <div className="bg-white rounded-lg p-6 text-center shadow-lg">
                  <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                    {item.step}
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-600">{item.desc}</p>
                </div>
                {item.step < 4 && (
                  <div className="hidden md:block absolute -right-2 top-1/2 transform -translate-y-1/2 text-blue-600 text-2xl">
                    →
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Siap Memulai Bisnis Anda?</h2>
          <p className="text-xl text-blue-100 mb-8">
            Hubungi tim kami sekarang untuk mendapatkan informasi lengkap tentang peluang franchise IA Garage
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
              📞 Hubungi Kami
            </button>
            <button className="bg-blue-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-400 transition-colors">
              📧 Email Inquiry
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Franchise
