import React, { useState } from 'react'
import { Clock, Users, Award, BookOpen, CheckCircle } from 'lucide-react'

interface TrainingProgram {
  id: string
  name: string
  duration: string
  level: string
  participants: number
  price: string
  schedule: string
  description: string
  modules: string[]
  benefits: string[]
  instructors: string
}

const Training = () => {
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null)

  const programs: TrainingProgram[] = [
    {
      id: '1',
      name: 'Basic Carwash Operation',
      duration: '1 Minggu',
      level: 'Beginner',
      participants: 12,
      price: 'Rp 500.000',
      schedule: 'Setiap Senin - Jumat',
      description: 'Program dasar untuk pemula yang ingin belajar teknik carwash profesional',
      modules: [
        'Pengenalan peralatan carwash',
        'Teknik cuci yang benar',
        'Safety & hygiene protocol',
        'Customer service basics',
        'Praktik langsung di lapangan'
      ],
      benefits: [
        'Sertifikat resmi',
        'Training kit lengkap',
        'Job placement assistance',
        'Lifetime support'
      ],
      instructors: 'Instruktur bersertifikat internasional'
    },
    {
      id: '2',
      name: 'Premium Detailing Specialist',
      duration: '2 Minggu',
      level: 'Intermediate',
      participants: 10,
      price: 'Rp 1.200.000',
      schedule: 'Setiap hari (intensif)',
      description: 'Program spesialisasi untuk menjadi detailing expert dengan teknik canggih',
      modules: [
        'Dasar detailing profesional',
        'Paint protection technology',
        'Interior deep cleaning',
        'Nano ceramic coating application',
        'Premium car care techniques',
        'Portfolio building'
      ],
      benefits: [
        'Sertifikat internasional',
        'Advanced tools demo',
        'Business consultation',
        'Networking dengan praktisi',
        'Exclusive community access'
      ],
      instructors: 'Master detailer dengan 10+ tahun pengalaman'
    },
    {
      id: '3',
      name: 'Business Management & Franchise',
      duration: '3 Minggu',
      level: 'Advanced',
      participants: 8,
      price: 'Rp 2.500.000',
      schedule: 'Flexible (online + offline)',
      description: 'Program komprehensif untuk mengelola bisnis carwash dan franchise opportunities',
      modules: [
        'Business planning & strategy',
        'Financial management',
        'Marketing & branding',
        'Franchise operations',
        'Staff management',
        'Technology integration',
        'Expansion strategies'
      ],
      benefits: [
        'MBA-level certificate',
        'Business plan template',
        'Mentorship program',
        'Investor connections',
        'Franchise support guaranteed'
      ],
      instructors: 'CEO & business consultants'
    },
    {
      id: '4',
      name: 'Customer Service Excellence',
      duration: '5 Hari',
      level: 'Beginner',
      participants: 15,
      price: 'Rp 350.000',
      schedule: 'Weekend (Sabtu-Selasa)',
      description: 'Meningkatkan soft skills dan customer service untuk kepuasan pelanggan maksimal',
      modules: [
        'Customer psychology',
        'Communication skills',
        'Complaint handling',
        'Upselling techniques',
        'Social media engagement',
        'Loyalty program management'
      ],
      benefits: [
        'Communication certificate',
        'Training materials',
        'Role-play practice',
        'Feedback personal'
      ],
      instructors: 'Customer service trainer profesional'
    },
    {
      id: '5',
      name: 'Eco-Friendly & Water-Saving',
      duration: '10 Hari',
      level: 'Intermediate',
      participants: 12,
      price: 'Rp 800.000',
      schedule: 'Setiap hari pukul 10.00-16.00',
      description: 'Program khusus untuk carwash ramah lingkungan dengan teknologi hemat air',
      modules: [
        'Eco-friendly product knowledge',
        'Water recycling systems',
        'Green technology setup',
        'Environmental compliance',
        'Cost efficiency analysis',
        'Sustainability certification'
      ],
      benefits: [
        'Green business certificate',
        'Supplier connections',
        'Cost analysis tools',
        'Sustainability guidelines',
        'Priority support'
      ],
      instructors: 'Environmental engineer & sustainability expert'
    },
    {
      id: '6',
      name: 'Digital Marketing for Carwash',
      duration: '7 Hari',
      level: 'Intermediate',
      participants: 10,
      price: 'Rp 600.000',
      schedule: 'Evening (18.00-21.00)',
      description: 'Menguasai digital marketing strategies khusus untuk industri carwash',
      modules: [
        'Social media strategy',
        'Content creation',
        'Google Business optimization',
        'Local SEO',
        'Online booking system',
        'Analytics & reporting'
      ],
      benefits: [
        'Digital marketing certificate',
        'Social media templates',
        'Analytics dashboard',
        'Marketing plan template',
        '3 bulan consulting'
      ],
      instructors: 'Digital marketing specialist & brand consultant'
    }
  ]

  const levels = Array.from(new Set(programs.map(p => p.level)))
  const filteredPrograms = selectedLevel
    ? programs.filter(p => p.level === selectedLevel)
    : programs

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-12">
        <div className="max-w-6xl mx-auto px-4">
          <h1 className="text-4xl font-bold mb-4">Program Pelatihan Profesional</h1>
          <p className="text-blue-100 text-lg">
            Tingkatkan skill dan expertise Anda dengan program training komprehensif dari IA Garage
          </p>
        </div>
      </section>

      {/* Training Section */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        {/* Level Filter */}
        <div className="mb-8 flex flex-wrap gap-3">
          <button
            onClick={() => setSelectedLevel(null)}
            className={`px-6 py-2 rounded-full font-medium transition-all ${
              selectedLevel === null
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:border-blue-600'
            }`}
          >
            Semua Program
          </button>
          {levels.map(level => (
            <button
              key={level}
              onClick={() => setSelectedLevel(level)}
              className={`px-6 py-2 rounded-full font-medium transition-all ${
                selectedLevel === level
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:border-blue-600'
              }`}
            >
              {level}
            </button>
          ))}
        </div>

        {/* Programs Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredPrograms.map(program => (
            <div key={program.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-2xl font-bold mb-2">{program.name}</h3>
                    <span className="inline-block bg-blue-400 text-xs font-bold px-3 py-1 rounded-full">
                      {program.level}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold">{program.price}</p>
                    <p className="text-sm text-blue-100">Investasi Terbaik</p>
                  </div>
                </div>
                <p className="text-blue-100">{program.description}</p>
              </div>

              {/* Body */}
              <div className="p-6">
                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="flex items-center gap-2">
                    <Clock size={20} className="text-blue-600" />
                    <div>
                      <p className="text-xs text-gray-600">Durasi</p>
                      <p className="font-semibold text-gray-900">{program.duration}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users size={20} className="text-blue-600" />
                    <div>
                      <p className="text-xs text-gray-600">Peserta</p>
                      <p className="font-semibold text-gray-900">Max {program.participants}</p>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-gray-600">Jadwal</p>
                    <p className="font-semibold text-gray-900">📅 {program.schedule}</p>
                  </div>
                </div>

                {/* Modules */}
                <div className="mb-6">
                  <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <BookOpen size={18} className="text-blue-600" />
                    Modul Pembelajaran
                  </h4>
                  <ul className="space-y-2">
                    {program.modules.map((module, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                        <span className="text-blue-600 mt-1">✓</span>
                        <span>{module}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Benefits */}
                <div className="mb-6 pb-6 border-b border-gray-200">
                  <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <Award size={18} className="text-green-600" />
                    Benefit
                  </h4>
                  <ul className="space-y-2">
                    {program.benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                        <CheckCircle size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Instructors */}
                <div className="mb-6">
                  <p className="text-sm text-gray-600 mb-2">👨‍🏫 Instruktur</p>
                  <p className="font-semibold text-gray-900">{program.instructors}</p>
                </div>

                {/* Enroll Button */}
                <button className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                  Daftar Sekarang
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-12">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Kenapa Memilih Training Kami?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: '🏅', title: 'Instruktur Expert', desc: 'Berpengalaman 10+ tahun di industri' },
              { icon: '📚', title: 'Kurikulum Modern', desc: 'Update dengan teknologi terbaru' },
              { icon: '💼', title: 'Job Placement', desc: 'Bantuan penempatan kerja & bisnis' },
              { icon: '🎓', title: 'Sertifikat', desc: 'Diakui industri dan internasional' },
            ].map((feature, idx) => (
              <div key={idx} className="text-center p-6 bg-blue-50 rounded-lg">
                <div className="text-4xl mb-3">{feature.icon}</div>
                <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Alumni Success */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Kisah Sukses Alumni</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: 'Budi Santoso', role: 'Franchise Owner', testimonial: 'Training memberikan saya fondasi bisnis yang kuat untuk mengembangkan franchise saya.' },
            { name: 'Siti Nurhaliza', role: 'Detailing Specialist', testimonial: 'Dari pemula hingga expert, training ini mengubah karir saya sepenuhnya.' },
            { name: 'Ahmad Ridho', role: 'Business Manager', testimonial: 'Program management training sangat practical dan langsung applicable di bisnis kami.' },
          ].map((alumni, idx) => (
            <div key={idx} className="bg-white rounded-lg shadow-lg p-6">
              <div className="mb-4">
                <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                  {alumni.name.charAt(0)}
                </div>
              </div>
              <h3 className="font-bold text-gray-900 mb-1">{alumni.name}</h3>
              <p className="text-sm text-blue-600 font-semibold mb-3">{alumni.role}</p>
              <p className="text-gray-600 text-sm italic">"{alumni.testimonial}"</p>
              <div className="flex gap-1 mt-4 text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <span key={i}>⭐</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Siap Mengembangkan Karir Anda?</h2>
          <p className="text-xl text-blue-100 mb-8">
            Daftar sekarang dan dapatkan early bird discount 20% untuk program pilihan Anda
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
              Lihat Jadwal Lengkap
            </button>
            <button className="bg-blue-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-400 transition-colors">
              Hubungi Tim Training
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Training
