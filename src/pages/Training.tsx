import React, { useState, useMemo } from 'react'
import { Clock, Users, Award, BookOpen, CheckCircle, GraduationCap, Calendar, ArrowRight, X, Check, AlertCircle, TrendingUp } from 'lucide-react'

const colors = {
  base: '#FFFBDB',
  text: '#000000',
  textPrimary: 'rgba(0,0,0,0.85)',
  textLight: 'rgba(0,0,0,0.6)',
  accent: '#2E4057',
  white: '#FFFFFF',
}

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
  const [viewMode, setViewMode] = useState<'grid' | 'compact'>('grid')
  const [expandedProgram, setExpandedProgram] = useState<string | null>(null)
  const [selectedProgram, setSelectedProgram] = useState<TrainingProgram | null>(null)
  const [comparisonList, setComparisonList] = useState<string[]>([])
  const [showComparison, setShowComparison] = useState(false)
  const [enrollmentForm, setEnrollmentForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  })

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
  const filteredPrograms = useMemo(() => {
    return selectedLevel
      ? programs.filter(p => p.level === selectedLevel)
      : programs
  }, [selectedLevel, programs])
  
  const toggleComparison = (programId: string) => {
    setComparisonList(prev => 
      prev.includes(programId) 
        ? prev.filter(id => id !== programId)
        : prev.length < 3 ? [...prev, programId] : prev
    )
  }
  
  const comparedPrograms = programs.filter(p => comparisonList.includes(p.id))
  
  const handleEnroll = (program: TrainingProgram) => {
    setSelectedProgram(program)
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.base }}>
      {/* Hero Section */}
      <section className="py-20" style={{ backgroundColor: colors.accent }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-4">
            <GraduationCap size={40} style={{ color: colors.white }} />
            <span 
              className="px-4 py-1.5 rounded-full text-sm font-semibold"
              style={{ backgroundColor: 'rgba(255,251,219,0.2)', color: colors.white }}
            >
              Professional Training Center
            </span>
          </div>
          <h1 
            className="text-4xl md:text-5xl font-bold mb-4"
            style={{ color: colors.white }}
          >
            Program Pelatihan Profesional
          </h1>
          <p 
            className="text-lg md:text-xl max-w-2xl"
            style={{ color: 'rgba(255,251,219,0.85)' }}
          >
            Tingkatkan skill dan expertise Anda dengan program training komprehensif dari IA Garage. Dari pemula hingga expert!
          </p>
          <div className="flex flex-wrap gap-6 mt-8">
            <div className="flex items-center gap-2" style={{ color: colors.white }}>
              <Users size={20} />
              <span>500+ Alumni Sukses</span>
            </div>
            <div className="flex items-center gap-2" style={{ color: colors.white }}>
              <Award size={20} />
              <span>Sertifikat Resmi</span>
            </div>
            <div className="flex items-center gap-2" style={{ color: colors.white }}>
              <BookOpen size={20} />
              <span>6 Program Tersedia</span>
            </div>
          </div>
        </div>
      </section>

      {/* Training Section */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        {/* Section Header */}
        <div className="text-center mb-10">
          <h2 
            className="text-3xl md:text-4xl font-bold mb-3"
            style={{ color: colors.text }}
          >
            Pilih Program Training
          </h2>
          <p style={{ color: colors.textLight }}>Temukan program yang sesuai dengan kebutuhan dan level Anda</p>
        </div>

        {/* Filter and View Controls */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          {/* Level Filter */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setSelectedLevel(null)}
              className="px-6 py-2.5 rounded-full font-semibold transition-all"
              style={{
                backgroundColor: selectedLevel === null ? colors.accent : colors.white,
                color: selectedLevel === null ? colors.white : colors.textPrimary,
                border: `2px solid ${selectedLevel === null ? colors.accent : colors.accent}`,
              }}
            >
              Semua Program ({programs.length})
            </button>
            {levels.map(level => (
              <button
                key={level}
                onClick={() => setSelectedLevel(level)}
                className="px-6 py-2.5 rounded-full font-semibold transition-all"
                style={{
                  backgroundColor: selectedLevel === level ? colors.accent : colors.white,
                  color: selectedLevel === level ? colors.white : colors.textPrimary,
                  border: `2px solid ${selectedLevel === level ? colors.accent : colors.accent}`,
                }}
              >
                {level}
              </button>
            ))}
          </div>
          
          {/* View Mode Toggle */}
          <div className="flex items-center gap-2">
            {comparisonList.length > 0 && (
              <button
                onClick={() => setShowComparison(true)}
                className="px-4 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2"
                style={{
                  backgroundColor: colors.accent,
                  color: colors.white,
                }}
              >
                <TrendingUp size={18} />
                Bandingkan ({comparisonList.length})
              </button>
            )}
            <button
              onClick={() => setViewMode(viewMode === 'grid' ? 'compact' : 'grid')}
              className="px-4 py-2.5 rounded-xl font-medium transition-all"
              style={{
                backgroundColor: colors.white,
                border: `2px solid ${colors.accent}`,
                color: colors.accent,
              }}
            >
              {viewMode === 'grid' ? 'Tampilan Ringkas' : 'Tampilan Detail'}
            </button>
          </div>
        </div>

        {/* Programs Grid/Compact */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {filteredPrograms.map(program => (
              <div 
                key={program.id} 
                className="rounded-2xl overflow-hidden transition-all hover:shadow-2xl relative"
                style={{ 
                  backgroundColor: colors.white,
                  border: '1px solid rgba(46,64,87,0.1)',
                  boxShadow: '0 4px 20px rgba(46,64,87,0.08)'
                }}
              >
                {/* Comparison Checkbox */}
                <div className="absolute top-4 right-4 z-10">
                  <button
                    onClick={() => toggleComparison(program.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                    style={{
                      backgroundColor: comparisonList.includes(program.id) ? colors.accent : colors.white,
                      border: `2px solid ${colors.accent}`,
                    }}
                  >
                    {comparisonList.includes(program.id) && (
                      <Check size={16} style={{ color: colors.white }} />
                    )}
                  </button>
                </div>
              {/* Header */}
              <div className="p-6" style={{ backgroundColor: colors.accent }}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 
                      className="text-xl md:text-2xl font-bold mb-2"
                      style={{ color: colors.white }}
                    >
                      {program.name}
                    </h3>
                    <span 
                      className="inline-block text-xs font-bold px-3 py-1 rounded-full"
                      style={{ backgroundColor: 'rgba(255,251,219,0.25)', color: colors.white }}
                    >
                      {program.level}
                    </span>
                  </div>
                  <div className="text-right">
                    <p 
                      className="text-2xl md:text-3xl font-bold"
                      style={{ color: colors.white }}
                    >
                      {program.price}
                    </p>
                    <p 
                      className="text-sm"
                      style={{ color: 'rgba(255,251,219,0.7)' }}
                    >
                      Investasi Terbaik
                    </p>
                  </div>
                </div>
                <p style={{ color: 'rgba(255,251,219,0.85)' }}>{program.description}</p>
              </div>

              {/* Body */}
              <div className="p-6">
                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: 'rgba(46,64,87,0.1)' }}
                    >
                      <Clock size={20} style={{ color: colors.accent }} />
                    </div>
                    <div>
                      <p className="text-xs" style={{ color: colors.textLight }}>Durasi</p>
                      <p className="font-semibold" style={{ color: colors.text }}>{program.duration}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: 'rgba(46,64,87,0.1)' }}
                    >
                      <Users size={20} style={{ color: colors.accent }} />
                    </div>
                    <div>
                      <p className="text-xs" style={{ color: colors.textLight }}>Peserta</p>
                      <p className="font-semibold" style={{ color: colors.text }}>Max {program.participants}</p>
                    </div>
                  </div>
                  <div className="col-span-2 flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: 'rgba(46,64,87,0.1)' }}
                    >
                      <Calendar size={20} style={{ color: colors.accent }} />
                    </div>
                    <div>
                      <p className="text-xs" style={{ color: colors.textLight }}>Jadwal</p>
                      <p className="font-semibold" style={{ color: colors.text }}>{program.schedule}</p>
                    </div>
                  </div>
                </div>

                {/* Modules */}
                <div className="mb-6">
                  <h4 
                    className="font-bold mb-3 flex items-center gap-2"
                    style={{ color: colors.text }}
                  >
                    <BookOpen size={18} style={{ color: colors.accent }} />
                    Modul Pembelajaran
                  </h4>
                  <ul className="space-y-2">
                    {program.modules.map((module, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm" style={{ color: colors.textPrimary }}>
                        <span style={{ color: colors.accent }} className="mt-0.5">✓</span>
                        <span>{module}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Benefits */}
                <div 
                  className="mb-6 pb-6"
                  style={{ borderBottom: '1px solid rgba(46,64,87,0.1)' }}
                >
                  <h4 
                    className="font-bold mb-3 flex items-center gap-2"
                    style={{ color: colors.text }}
                  >
                    <Award size={18} style={{ color: colors.accent }} />
                    Benefit
                  </h4>
                  <ul className="space-y-2">
                    {program.benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm" style={{ color: colors.textPrimary }}>
                        <CheckCircle size={16} style={{ color: colors.accent }} className="mt-0.5 flex-shrink-0" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Instructors */}
                <div className="mb-6">
                  <p className="text-sm mb-2" style={{ color: colors.textLight }}>👨‍🏫 Instruktur</p>
                  <p className="font-semibold" style={{ color: colors.text }}>{program.instructors}</p>
                </div>

                {/* Enroll Button */}
                <button 
                  onClick={() => handleEnroll(program)}
                  className="w-full py-3.5 rounded-xl font-semibold transition-all hover:shadow-lg flex items-center justify-center gap-2"
                  style={{ 
                    backgroundColor: colors.accent,
                    color: colors.white
                  }}
                >
                  Daftar Sekarang
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
        ) : (
          /* Compact View */
          <div className="space-y-4">
            {filteredPrograms.map(program => (
              <div
                key={program.id}
                className="rounded-2xl overflow-hidden transition-all"
                style={{
                  backgroundColor: colors.white,
                  border: '1px solid rgba(46,64,87,0.1)',
                }}
              >
                {/* Compact Header */}
                <div 
                  className="p-6 cursor-pointer hover:bg-opacity-95 transition-all"
                  onClick={() => setExpandedProgram(expandedProgram === program.id ? null : program.id)}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold" style={{ color: colors.text }}>
                          {program.name}
                        </h3>
                        <span 
                          className="text-xs font-bold px-3 py-1 rounded-full"
                          style={{ backgroundColor: 'rgba(46,64,87,0.1)', color: colors.accent }}
                        >
                          {program.level}
                        </span>
                      </div>
                      <p className="text-sm mb-3" style={{ color: colors.textLight }}>
                        {program.description}
                      </p>
                      <div className="flex flex-wrap gap-4 text-sm">
                        <span className="flex items-center gap-2" style={{ color: colors.textPrimary }}>
                          <Clock size={16} style={{ color: colors.accent }} />
                          {program.duration}
                        </span>
                        <span className="flex items-center gap-2" style={{ color: colors.textPrimary }}>
                          <Users size={16} style={{ color: colors.accent }} />
                          Max {program.participants}
                        </span>
                        <span className="flex items-center gap-2" style={{ color: colors.textPrimary }}>
                          <Calendar size={16} style={{ color: colors.accent }} />
                          {program.schedule}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold" style={{ color: colors.accent }}>
                        {program.price}
                      </p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleEnroll(program)
                        }}
                        className="mt-2 px-6 py-2 rounded-xl font-semibold transition-all"
                        style={{
                          backgroundColor: colors.accent,
                          color: colors.white,
                        }}
                      >
                        Daftar
                      </button>
                    </div>
                  </div>
                </div>
                
                {/* Expandable Details */}
                {expandedProgram === program.id && (
                  <div 
                    className="px-6 pb-6 space-y-4"
                    style={{ borderTop: '1px solid rgba(46,64,87,0.1)' }}
                  >
                    <div className="grid md:grid-cols-2 gap-6 pt-4">
                      {/* Modules */}
                      <div>
                        <h4 className="font-bold mb-3 flex items-center gap-2" style={{ color: colors.text }}>
                          <BookOpen size={18} style={{ color: colors.accent }} />
                          Modul Pembelajaran
                        </h4>
                        <ul className="space-y-2">
                          {program.modules.map((module, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm" style={{ color: colors.textPrimary }}>
                              <span style={{ color: colors.accent }} className="mt-0.5">✓</span>
                              <span>{module}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      {/* Benefits */}
                      <div>
                        <h4 className="font-bold mb-3 flex items-center gap-2" style={{ color: colors.text }}>
                          <Award size={18} style={{ color: colors.accent }} />
                          Benefit
                        </h4>
                        <ul className="space-y-2">
                          {program.benefits.map((benefit, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm" style={{ color: colors.textPrimary }}>
                              <CheckCircle size={16} style={{ color: colors.accent }} className="mt-0.5 flex-shrink-0" />
                              <span>{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    
                    <div className="pt-2">
                      <p className="text-sm" style={{ color: colors.textLight }}>
                        👨‍🏫 <strong>Instruktur:</strong> {program.instructors}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Comparison Modal */}
      {showComparison && comparedPrograms.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
          onClick={() => setShowComparison(false)}
        >
          <div
            className="max-w-6xl w-full max-h-[90vh] overflow-y-auto rounded-3xl"
            style={{ backgroundColor: colors.base }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between p-6" style={{ backgroundColor: colors.base, borderBottom: '1px solid rgba(46,64,87,0.1)' }}>
              <h2 className="text-2xl font-bold" style={{ color: colors.text }}>
                Perbandingan Program
              </h2>
              <button
                onClick={() => setShowComparison(false)}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X size={24} style={{ color: colors.text }} />
              </button>
            </div>
            
            <div className="p-6">
              <div className="grid gap-6" style={{ gridTemplateColumns: `repeat(${comparedPrograms.length}, 1fr)` }}>
                {comparedPrograms.map(program => (
                  <div
                    key={program.id}
                    className="rounded-2xl p-6 space-y-4"
                    style={{
                      backgroundColor: colors.white,
                      border: '2px solid rgba(46,64,87,0.1)',
                    }}
                  >
                    <div>
                      <h3 className="text-xl font-bold mb-2" style={{ color: colors.text }}>
                        {program.name}
                      </h3>
                      <span
                        className="inline-block text-xs font-bold px-3 py-1 rounded-full"
                        style={{ backgroundColor: 'rgba(46,64,87,0.1)', color: colors.accent }}
                      >
                        {program.level}
                      </span>
                    </div>
                    
                    <div>
                      <p className="text-3xl font-bold" style={{ color: colors.accent }}>
                        {program.price}
                      </p>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <p><strong>Durasi:</strong> {program.duration}</p>
                      <p><strong>Peserta:</strong> Max {program.participants}</p>
                      <p><strong>Jadwal:</strong> {program.schedule}</p>
                    </div>
                    
                    <div>
                      <p className="font-bold mb-2">Modul:</p>
                      <ul className="space-y-1 text-sm">
                        {program.modules.slice(0, 3).map((mod, idx) => (
                          <li key={idx} style={{ color: colors.textPrimary }}>• {mod}</li>
                        ))}
                        {program.modules.length > 3 && (
                          <li style={{ color: colors.textLight }}>+{program.modules.length - 3} lainnya</li>
                        )}
                      </ul>
                    </div>
                    
                    <button
                      onClick={() => {
                        setShowComparison(false)
                        handleEnroll(program)
                      }}
                      className="w-full py-3 rounded-xl font-semibold transition-all"
                      style={{
                        backgroundColor: colors.accent,
                        color: colors.white,
                      }}
                    >
                      Pilih Program Ini
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enrollment Modal */}
      {selectedProgram && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
          onClick={() => setSelectedProgram(null)}
        >
          <div
            className="max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-3xl"
            style={{ backgroundColor: colors.base }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between p-6" style={{ backgroundColor: colors.base, borderBottom: '1px solid rgba(46,64,87,0.1)' }}>
              <h2 className="text-2xl font-bold" style={{ color: colors.text }}>
                Pendaftaran Program
              </h2>
              <button
                onClick={() => setSelectedProgram(null)}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X size={24} style={{ color: colors.text }} />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Program Summary */}
              <div 
                className="p-4 rounded-xl"
                style={{ backgroundColor: 'rgba(46,64,87,0.05)' }}
              >
                <h3 className="font-bold mb-2" style={{ color: colors.text }}>
                  {selectedProgram.name}
                </h3>
                <div className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: colors.textLight }}>
                    {selectedProgram.duration} • {selectedProgram.level}
                  </span>
                  <span className="text-2xl font-bold" style={{ color: colors.accent }}>
                    {selectedProgram.price}
                  </span>
                </div>
              </div>
              
              {/* Form */}
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: colors.text }}>
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    value={enrollmentForm.name}
                    onChange={(e) => setEnrollmentForm({...enrollmentForm, name: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl transition-all focus:outline-none focus:ring-2"
                    style={{
                      backgroundColor: colors.white,
                      border: '2px solid rgba(46,64,87,0.15)',
                      color: colors.text,
                    }}
                    placeholder="John Doe"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: colors.text }}>
                    Email *
                  </label>
                  <input
                    type="email"
                    value={enrollmentForm.email}
                    onChange={(e) => setEnrollmentForm({...enrollmentForm, email: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl transition-all focus:outline-none focus:ring-2"
                    style={{
                      backgroundColor: colors.white,
                      border: '2px solid rgba(46,64,87,0.15)',
                      color: colors.text,
                    }}
                    placeholder="john@example.com"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: colors.text }}>
                    No. Telepon *
                  </label>
                  <input
                    type="tel"
                    value={enrollmentForm.phone}
                    onChange={(e) => setEnrollmentForm({...enrollmentForm, phone: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl transition-all focus:outline-none focus:ring-2"
                    style={{
                      backgroundColor: colors.white,
                      border: '2px solid rgba(46,64,87,0.15)',
                      color: colors.text,
                    }}
                    placeholder="08123456789"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: colors.text }}>
                    Pesan (Opsional)
                  </label>
                  <textarea
                    value={enrollmentForm.message}
                    onChange={(e) => setEnrollmentForm({...enrollmentForm, message: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl transition-all focus:outline-none focus:ring-2 resize-none"
                    style={{
                      backgroundColor: colors.white,
                      border: '2px solid rgba(46,64,87,0.15)',
                      color: colors.text,
                    }}
                    placeholder="Ada pertanyaan atau kebutuhan khusus?"
                    rows={4}
                  />
                </div>
                
                {/* Info Notice */}
                <div 
                  className="p-4 rounded-xl flex gap-3"
                  style={{ backgroundColor: '#FEF3C7' }}
                >
                  <AlertCircle size={20} style={{ color: '#F59E0B', flexShrink: 0 }} />
                  <p className="text-sm" style={{ color: '#92400E' }}>
                    Tim kami akan menghubungi Anda dalam 1x24 jam untuk konfirmasi pendaftaran dan pembayaran.
                  </p>
                </div>
                
                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full py-4 rounded-xl font-bold text-lg transition-all hover:shadow-lg"
                  style={{
                    backgroundColor: colors.accent,
                    color: colors.white,
                  }}
                >
                  Kirim Pendaftaran
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Features Section */}
      <section className="py-16" style={{ backgroundColor: 'rgba(46,64,87,0.05)' }}>
        <div className="max-w-6xl mx-auto px-6">
          <h2 
            className="text-3xl md:text-4xl font-bold mb-10 text-center"
            style={{ color: colors.text }}
          >
            Kenapa Memilih Training Kami?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: '🏅', title: 'Instruktur Expert', desc: 'Berpengalaman 10+ tahun di industri' },
              { icon: '📚', title: 'Kurikulum Modern', desc: 'Update dengan teknologi terbaru' },
              { icon: '💼', title: 'Job Placement', desc: 'Bantuan penempatan kerja & bisnis' },
              { icon: '🎓', title: 'Sertifikat', desc: 'Diakui industri dan internasional' },
            ].map((feature, idx) => (
              <div 
                key={idx} 
                className="text-center p-6 rounded-2xl"
                style={{ backgroundColor: colors.white }}
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="font-bold mb-2" style={{ color: colors.text }}>{feature.title}</h3>
                <p className="text-sm" style={{ color: colors.textPrimary }}>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Alumni Success */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 
          className="text-3xl md:text-4xl font-bold mb-10 text-center"
          style={{ color: colors.text }}
        >
          Kisah Sukses Alumni
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { name: 'Budi Santoso', role: 'Franchise Owner', testimonial: 'Training memberikan saya fondasi bisnis yang kuat untuk mengembangkan franchise saya.' },
            { name: 'Siti Nurhaliza', role: 'Detailing Specialist', testimonial: 'Dari pemula hingga expert, training ini mengubah karir saya sepenuhnya.' },
            { name: 'Ahmad Ridho', role: 'Business Manager', testimonial: 'Program management training sangat practical dan langsung applicable di bisnis kami.' },
          ].map((alumni, idx) => (
            <div 
              key={idx} 
              className="rounded-2xl p-6"
              style={{ 
                backgroundColor: colors.white,
                border: '1px solid rgba(46,64,87,0.1)',
                boxShadow: '0 4px 20px rgba(46,64,87,0.08)'
              }}
            >
              <div className="mb-4">
                <div 
                  className="w-14 h-14 rounded-full flex items-center justify-center font-bold text-xl"
                  style={{ backgroundColor: colors.accent, color: colors.white }}
                >
                  {alumni.name.charAt(0)}
                </div>
              </div>
              <h3 className="font-bold mb-1" style={{ color: colors.text }}>{alumni.name}</h3>
              <p className="text-sm font-semibold mb-3" style={{ color: colors.accent }}>{alumni.role}</p>
              <p className="text-sm italic" style={{ color: colors.textPrimary }}>"{alumni.testimonial}"</p>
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
      <section className="py-16" style={{ backgroundColor: colors.accent }}>
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 
            className="text-3xl md:text-4xl font-bold mb-4"
            style={{ color: colors.white }}
          >
            Siap Mengembangkan Karir Anda?
          </h2>
          <p 
            className="text-lg mb-8"
            style={{ color: 'rgba(255,251,219,0.85)' }}
          >
            Daftar sekarang dan dapatkan early bird discount 20% untuk program pilihan Anda
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button 
              className="px-8 py-3.5 rounded-xl font-semibold transition-all hover:shadow-lg"
              style={{ 
                backgroundColor: colors.base,
                color: colors.accent
              }}
            >
              Lihat Jadwal Lengkap
            </button>
            <button 
              className="px-8 py-3.5 rounded-xl font-semibold transition-all"
              style={{ 
                backgroundColor: colors.white,
                color: colors.accent,
                border: `2px solid ${colors.white}`
              }}
            >
              Hubungi Tim Training
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Training
