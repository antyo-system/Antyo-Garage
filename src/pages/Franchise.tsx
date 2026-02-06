import React from 'react'
import { CheckCircle, TrendingUp, Users, Award, Briefcase, MapPin, Phone, Mail, ArrowRight, Building2 } from 'lucide-react'

const colors = {
  base: '#FFFBDB',
  text: '#000000',
  textPrimary: 'rgba(0,0,0,0.85)',
  textLight: 'rgba(0,0,0,0.6)',
  accent: '#2E4057',
  white: '#FFFFFF',
}

const Franchise = () => {
  const benefits = [
    {
      icon: <TrendingUp size={28} style={{ color: colors.accent }} />,
      title: 'Potensi Keuntungan Tinggi',
      description: 'Investasi dengan ROI yang menarik dan pertumbuhan bisnis yang terukur'
    },
    {
      icon: <Award size={28} style={{ color: colors.accent }} />,
      title: 'Brand Terkenal',
      description: 'Gunakan brand IA Garage yang sudah terpercaya di pasar'
    },
    {
      icon: <Users size={28} style={{ color: colors.accent }} />,
      title: 'Support Penuh',
      description: 'Tim support yang siap membantu dalam marketing dan operasional'
    },
    {
      icon: <CheckCircle size={28} style={{ color: colors.accent }} />,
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
    <div className="min-h-screen" style={{ backgroundColor: colors.base }}>
      {/* Hero Section */}
      <section className="py-20" style={{ backgroundColor: colors.accent }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-4">
            <Building2 size={36} style={{ color: colors.white }} />
            <span 
              className="px-4 py-1.5 rounded-full text-sm font-semibold"
              style={{ backgroundColor: 'rgba(255,251,219,0.2)', color: colors.white }}
            >
              Franchise Opportunity
            </span>
          </div>
          <h1 
            className="text-4xl md:text-5xl font-bold mb-4"
            style={{ color: colors.white }}
          >
            Bergabunglah dengan IA Garage
          </h1>
          <p 
            className="text-lg md:text-xl max-w-2xl mb-8"
            style={{ color: 'rgba(255,251,219,0.85)' }}
          >
            Peluang bisnis menguntungkan di industri carwash yang terus berkembang. Mulai bisnis dengan brand terpercaya!
          </p>
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center gap-2" style={{ color: colors.white }}>
              <Briefcase size={20} />
              <span>50+ Outlet</span>
            </div>
            <div className="flex items-center gap-2" style={{ color: colors.white }}>
              <MapPin size={20} />
              <span>Seluruh Indonesia</span>
            </div>
            <div className="flex items-center gap-2" style={{ color: colors.white }}>
              <TrendingUp size={20} />
              <span>ROI 18-24 Bulan</span>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h2 
            className="text-3xl md:text-4xl font-bold mb-3"
            style={{ color: colors.text }}
          >
            Keuntungan Menjadi Franchisee
          </h2>
          <p style={{ color: colors.textLight }}>Nikmati berbagai keuntungan bergabung dengan jaringan IA Garage</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((benefit, idx) => (
            <div 
              key={idx} 
              className="p-6 rounded-2xl transition-all hover:shadow-lg"
              style={{ 
                backgroundColor: colors.white,
                border: '1px solid rgba(46,64,87,0.1)',
                boxShadow: '0 4px 20px rgba(46,64,87,0.08)'
              }}
            >
              <div 
                className="w-14 h-14 rounded-xl flex items-center justify-center mb-4"
                style={{ backgroundColor: 'rgba(46,64,87,0.1)' }}
              >
                {benefit.icon}
              </div>
              <h3 
                className="text-lg font-bold mb-2"
                style={{ color: colors.text }}
              >
                {benefit.title}
              </h3>
              <p className="text-sm" style={{ color: colors.textPrimary }}>{benefit.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Packages Section */}
      <section className="py-16" style={{ backgroundColor: 'rgba(46,64,87,0.05)' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 
              className="text-3xl md:text-4xl font-bold mb-3"
              style={{ color: colors.text }}
            >
              Paket Franchise
            </h2>
            <p style={{ color: colors.textLight }}>Pilih paket yang sesuai dengan budget dan target bisnis Anda</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {franchisePackages.map((pkg, idx) => (
              <div
                key={idx}
                className={`rounded-2xl overflow-hidden transition-all hover:shadow-xl ${
                  pkg.featured ? 'md:scale-105' : ''
                }`}
                style={{ 
                  backgroundColor: colors.white,
                  border: pkg.featured ? `2px solid ${colors.accent}` : '1px solid rgba(46,64,87,0.1)',
                  boxShadow: '0 4px 20px rgba(46,64,87,0.08)'
                }}
              >
                {pkg.featured && (
                  <div 
                    className="py-2.5 text-center font-bold text-sm"
                    style={{ backgroundColor: colors.accent, color: colors.white }}
                  >
                    ⭐ PALING POPULER
                  </div>
                )}
                <div className="p-6">
                  <h3 
                    className="text-2xl font-bold mb-2"
                    style={{ color: colors.text }}
                  >
                    {pkg.name}
                  </h3>
                  <p 
                    className="text-3xl font-bold mb-6"
                    style={{ color: colors.accent }}
                  >
                    {pkg.price}
                  </p>

                  <div className="space-y-3 mb-6">
                    {pkg.includes.map((item, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <CheckCircle size={18} style={{ color: colors.accent }} className="flex-shrink-0" />
                        <span className="text-sm" style={{ color: colors.textPrimary }}>{item}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    className="w-full py-3.5 rounded-xl font-semibold transition-all hover:shadow-lg flex items-center justify-center gap-2"
                    style={{
                      backgroundColor: pkg.featured ? colors.accent : colors.white,
                      color: pkg.featured ? colors.white : colors.accent,
                      border: pkg.featured ? 'none' : '1px solid rgba(46,64,87,0.15)'
                    }}
                  >
                    Hubungi Kami
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Requirements Section */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h2 
            className="text-3xl md:text-4xl font-bold mb-3"
            style={{ color: colors.text }}
          >
            Syarat & Ketentuan
          </h2>
          <p style={{ color: colors.textLight }}>Persyaratan untuk menjadi mitra franchise IA Garage</p>
        </div>
        <div 
          className="rounded-2xl p-8"
          style={{ 
            backgroundColor: colors.white,
            border: '1px solid rgba(46,64,87,0.1)',
            boxShadow: '0 4px 20px rgba(46,64,87,0.08)'
          }}
        >
          <div className="space-y-4">
            {requirements.map((req, idx) => (
              <div key={idx} className="flex items-start gap-4">
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold"
                  style={{ backgroundColor: colors.accent, color: colors.white }}
                >
                  {idx + 1}
                </div>
                <p className="pt-1" style={{ color: colors.textPrimary }}>{req}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16" style={{ backgroundColor: 'rgba(46,64,87,0.05)' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 
              className="text-3xl md:text-4xl font-bold mb-3"
              style={{ color: colors.text }}
            >
              Proses Bergabung
            </h2>
            <p style={{ color: colors.textLight }}>4 langkah mudah untuk memulai bisnis franchise Anda</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: 1, title: 'Konsultasi', desc: 'Diskusi potensi bisnis Anda' },
              { step: 2, title: 'Evaluasi', desc: 'Review kelayakan lokasi & modal' },
              { step: 3, title: 'Perjanjian', desc: 'Finalisasi kontrak franchise' },
              { step: 4, title: 'Setup', desc: 'Instalasi & training penuh' },
            ].map((item) => (
              <div key={item.step} className="relative">
                <div 
                  className="rounded-2xl p-6 text-center"
                  style={{ 
                    backgroundColor: colors.white,
                    border: '1px solid rgba(46,64,87,0.1)',
                    boxShadow: '0 4px 20px rgba(46,64,87,0.08)'
                  }}
                >
                  <div 
                    className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold"
                    style={{ backgroundColor: colors.accent, color: colors.white }}
                  >
                    {item.step}
                  </div>
                  <h3 className="font-bold mb-2" style={{ color: colors.text }}>{item.title}</h3>
                  <p className="text-sm" style={{ color: colors.textPrimary }}>{item.desc}</p>
                </div>
                {item.step < 4 && (
                  <div 
                    className="hidden md:block absolute -right-3 top-1/2 transform -translate-y-1/2 text-2xl"
                    style={{ color: colors.accent }}
                  >
                    →
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16" style={{ backgroundColor: colors.accent }}>
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 
            className="text-3xl md:text-4xl font-bold mb-4"
            style={{ color: colors.white }}
          >
            Siap Memulai Bisnis Anda?
          </h2>
          <p 
            className="text-lg mb-8"
            style={{ color: 'rgba(255,251,219,0.85)' }}
          >
            Hubungi tim kami sekarang untuk mendapatkan informasi lengkap tentang peluang franchise IA Garage
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button 
              className="px-8 py-3.5 rounded-xl font-semibold transition-all hover:shadow-lg flex items-center justify-center gap-2"
              style={{ 
                backgroundColor: colors.white,
                color: colors.accent
              }}
            >
              <Phone size={18} />
              Hubungi Kami
            </button>
            <button 
              className="px-8 py-3.5 rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
              style={{ 
                backgroundColor: colors.white,
                color: colors.accent,
                border: '1px solid rgba(255,255,255,0.3)'
              }}
            >
              <Mail size={18} />
              Email Inquiry
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Franchise
