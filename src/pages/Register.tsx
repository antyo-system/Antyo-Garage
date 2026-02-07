import React, { useState, useMemo } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { checkRateLimit } from '../lib/rateLimit'
import { User, Mail, Lock, UserPlus, AlertCircle, CheckCircle, Eye, EyeOff, Shield, Zap, Gift, Car, Check, X } from 'lucide-react'

// Color Palette FINAL
const colors = {
  base: '#FFFBDB',
  text: '#000000',
  textPrimary: 'rgba(0,0,0,0.85)',
  textLight: 'rgba(0,0,0,0.6)',
  accent: '#2E4057',
  white: '#FFFFFF',
}

// Benefits
const benefits = [
  { icon: <Zap size={20} />, title: 'Booking Instan', desc: 'Pesan layanan dalam hitungan detik' },
  { icon: <Shield size={20} />, title: 'Pembayaran Aman', desc: 'Transaksi terenkripsi & terlindungi' },
  { icon: <Gift size={20} />, title: 'Promo Eksklusif', desc: 'Diskon khusus member terdaftar' },
]

// Password requirements
const passwordRequirements = [
  { key: 'length', label: 'Minimal 6 karakter', check: (pw: string) => pw.length >= 6 },
  { key: 'hasLetter', label: 'Mengandung huruf', check: (pw: string) => /[a-zA-Z]/.test(pw) },
  { key: 'hasNumber', label: 'Mengandung angka', check: (pw: string) => /[0-9]/.test(pw) },
]

export default function Register() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    website: ''
  })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [focusedField, setFocusedField] = useState<string | null>(null)
  
  const navigate = useNavigate()
  const { signUp, signInWithGoogle } = useAuth()

  // Password strength calculation
  const passwordStrength = useMemo(() => {
    const pw = formData.password
    if (!pw) return { score: 0, label: '', color: '' }
    
    let score = 0
    if (pw.length >= 6) score++
    if (pw.length >= 8) score++
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++
    if (/[0-9]/.test(pw)) score++
    if (/[^a-zA-Z0-9]/.test(pw)) score++

    if (score <= 1) return { score: 1, label: 'Lemah', color: '#EF4444' }
    if (score <= 2) return { score: 2, label: 'Cukup', color: '#F59E0B' }
    if (score <= 3) return { score: 3, label: 'Bagus', color: '#10B981' }
    return { score: 4, label: 'Kuat', color: '#059669' }
  }, [formData.password])

  // Password match check
  const passwordsMatch = formData.password && formData.confirmPassword && formData.password === formData.confirmPassword

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setError(null)
  }

  const validateForm = (): string | null => {
    if (!formData.fullName.trim()) return 'Nama lengkap tidak boleh kosong'
    if (!formData.email.trim()) return 'Email tidak boleh kosong'
    if (!formData.email.includes('@')) return 'Format email tidak valid'
    if (!formData.password) return 'Password tidak boleh kosong'
    if (formData.password.length < 6) return 'Password harus minimal 6 karakter'
    if (formData.password !== formData.confirmPassword) return 'Password dan konfirmasi password tidak sama'
    return null
  }

  const handleGoogleLogin = async () => {
    setLoading(true)
    setError(null)
    const { error: googleError } = await signInWithGoogle()
    if (googleError) {
      setError(googleError)
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.website) {
      setError('Permintaan ditolak')
      return
    }

    const rate = checkRateLimit('register', 3, 10 * 60 * 1000)
    if (!rate.allowed) {
      const seconds = Math.ceil(rate.retryAfterMs / 1000)
      setError(`Terlalu banyak percobaan. Coba lagi dalam ${seconds} detik.`)
      return
    }
    
    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setLoading(true)
    setError(null)

    const { error: signUpError } = await signUp(formData.email, formData.password, formData.fullName)

    if (signUpError) {
      setError(signUpError)
      setLoading(false)
    } else {
      setSuccess(true)
      try {
        await fetch('/api/send-verification', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: formData.email,
            fullName: formData.fullName,
            token: 'temporary-token'
          })
        })
      } catch (err) {
        console.error('Failed to send verification email:', err)
      }
      
      setTimeout(() => {
        navigate('/login', { 
          state: { message: 'Akun berhasil dibuat! Cek email Anda untuk verifikasi.' }
        })
      }, 3000)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: colors.base }}>
        <div 
          className="max-w-md w-full rounded-3xl p-8 text-center"
          style={{ 
            backgroundColor: colors.white,
            boxShadow: '0 4px 24px rgba(46,64,87,0.12)'
          }}
        >
          <div 
            className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce"
            style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)' }}
          >
            <CheckCircle size={48} style={{ color: '#10B981' }} />
          </div>
          <h2 className="text-2xl font-bold mb-3" style={{ color: '#10B981' }}>
            Pendaftaran Berhasil!
          </h2>
          <p className="mb-2" style={{ color: colors.textPrimary }}>
            Kami telah mengirim email verifikasi ke:
          </p>
          <p 
            className="font-semibold mb-4 px-4 py-2 rounded-lg inline-block"
            style={{ backgroundColor: colors.base, color: colors.accent }}
          >
            {formData.email}
          </p>
          <p className="mb-6 text-sm" style={{ color: colors.textLight }}>
            Silakan cek inbox atau folder spam email Anda.
          </p>
          <div 
            className="w-8 h-8 border-3 border-t-transparent rounded-full animate-spin mx-auto"
            style={{ borderColor: `${colors.accent} transparent ${colors.accent} ${colors.accent}` }}
          />
          <p className="mt-4 text-sm" style={{ color: colors.textLight }}>
            Mengarahkan ke halaman login...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: colors.base }}>
      {/* Left Side - Branding (Hidden on mobile) */}
      <div 
        className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden"
        style={{ 
          background: `linear-gradient(135deg, ${colors.accent} 0%, #1a2a3a 100%)`
        }}
      >
        {/* Decorative elements */}
        <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full opacity-10" style={{ backgroundColor: colors.base }} />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full opacity-10" style={{ backgroundColor: colors.base }} />

        {/* Logo */}
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'rgba(255,251,219,0.15)' }}
            >
              <Car size={28} style={{ color: colors.base }} />
            </div>
            <span className="text-2xl font-bold" style={{ color: colors.white }}>
              Antyo Garage
            </span>
          </Link>
        </div>

        {/* Main Content */}
        <div className="relative z-10 space-y-8">
          <div>
            <h2 
              className="text-4xl font-bold mb-4 leading-tight"
              style={{ color: colors.white }}
            >
              Bergabung dengan<br />
              <span style={{ color: colors.base }}>12,500+ Member</span>
            </h2>
            <p className="text-lg opacity-80" style={{ color: colors.white }}>
              Daftar sekarang dan nikmati berbagai keuntungan eksklusif.
            </p>
          </div>

          {/* Benefits */}
          <div className="space-y-4">
            {benefits.map((benefit, idx) => (
              <div 
                key={idx}
                className="flex items-start gap-4 p-4 rounded-xl transition-all hover:translate-x-2"
                style={{ 
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  backdropFilter: 'blur(10px)'
                }}
              >
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: 'rgba(255,251,219,0.2)' }}
                >
                  <span style={{ color: colors.base }}>{benefit.icon}</span>
                </div>
                <div>
                  <h4 className="font-semibold mb-1" style={{ color: colors.white }}>
                    {benefit.title}
                  </h4>
                  <p className="text-sm opacity-70" style={{ color: colors.white }}>
                    {benefit.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10">
          <p className="text-sm opacity-60" style={{ color: colors.white }}>
            © 2026 Antyo Garage. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 overflow-y-auto">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-6">
            <Link to="/" className="inline-flex items-center gap-2">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: colors.accent }}
              >
                <Car size={24} style={{ color: colors.white }} />
              </div>
              <span className="text-xl font-bold" style={{ color: colors.accent }}>
                Antyo Garage
              </span>
            </Link>
          </div>

          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2" style={{ color: colors.text }}>
              Buat Akun Baru
            </h1>
            <p style={{ color: colors.textLight }}>
              Isi formulir di bawah untuk mendaftar
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div 
              className="mb-6 rounded-xl p-4 flex items-start gap-3 animate-shake"
              style={{ 
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)'
              }}
            >
              <AlertCircle size={20} style={{ color: '#DC2626', flexShrink: 0, marginTop: 2 }} />
              <p className="text-sm" style={{ color: '#DC2626' }}>{error}</p>
            </div>
          )}

          {/* Register Card */}
          <div 
            className="rounded-2xl p-6 md:p-8"
            style={{ 
              backgroundColor: colors.white,
              boxShadow: '0 4px 24px rgba(46,64,87,0.12)',
              border: '1px solid rgba(46,64,87,0.08)'
            }}
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Honeypot */}
              <div className="hidden">
                <input
                  name="website"
                  type="text"
                  value={formData.website}
                  onChange={handleChange}
                  autoComplete="off"
                  tabIndex={-1}
                />
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>
                  Nama Lengkap
                </label>
                <div className="relative">
                  <div 
                    className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: focusedField === 'fullName' ? colors.accent : colors.textLight }}
                  >
                    <User size={18} />
                  </div>
                  <input
                    name="fullName"
                    type="text"
                    value={formData.fullName}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('fullName')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Nama lengkap Anda"
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl transition-all focus:outline-none"
                    style={{ 
                      backgroundColor: colors.white,
                      border: focusedField === 'fullName' ? `2px solid ${colors.accent}` : '1px solid rgba(46,64,87,0.15)',
                      color: colors.textPrimary,
                      boxShadow: focusedField === 'fullName' ? `0 0 0 3px rgba(46,64,87,0.1)` : 'none'
                    }}
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>
                  Email
                </label>
                <div className="relative">
                  <div 
                    className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: focusedField === 'email' ? colors.accent : colors.textLight }}
                  >
                    <Mail size={18} />
                  </div>
                  <input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="nama@email.com"
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl transition-all focus:outline-none"
                    style={{ 
                      backgroundColor: colors.white,
                      border: focusedField === 'email' ? `2px solid ${colors.accent}` : '1px solid rgba(46,64,87,0.15)',
                      color: colors.textPrimary,
                      boxShadow: focusedField === 'email' ? `0 0 0 3px rgba(46,64,87,0.1)` : 'none'
                    }}
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>
                  Password
                </label>
                <div className="relative">
                  <div 
                    className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: focusedField === 'password' ? colors.accent : colors.textLight }}
                  >
                    <Lock size={18} />
                  </div>
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Buat password"
                    className="w-full pl-12 pr-12 py-3.5 rounded-xl transition-all focus:outline-none"
                    style={{ 
                      backgroundColor: colors.white,
                      border: focusedField === 'password' ? `2px solid ${colors.accent}` : '1px solid rgba(46,64,87,0.15)',
                      color: colors.textPrimary,
                      boxShadow: focusedField === 'password' ? `0 0 0 3px rgba(46,64,87,0.1)` : 'none'
                    }}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-lg transition-colors hover:bg-gray-100"
                    style={{ color: colors.textLight }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {/* Password Strength Indicator */}
                {formData.password && (
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(46,64,87,0.1)' }}>
                        <div 
                          className="h-full rounded-full transition-all duration-300"
                          style={{ 
                            width: `${(passwordStrength.score / 4) * 100}%`,
                            backgroundColor: passwordStrength.color
                          }}
                        />
                      </div>
                      <span className="text-xs font-medium" style={{ color: passwordStrength.color }}>
                        {passwordStrength.label}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {passwordRequirements.map((req) => (
                        <div 
                          key={req.key}
                          className="flex items-center gap-1 text-xs"
                          style={{ color: req.check(formData.password) ? '#10B981' : colors.textLight }}
                        >
                          {req.check(formData.password) ? <Check size={12} /> : <X size={12} />}
                          <span>{req.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.textPrimary }}>
                  Konfirmasi Password
                </label>
                <div className="relative">
                  <div 
                    className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: focusedField === 'confirmPassword' ? colors.accent : colors.textLight }}
                  >
                    <Lock size={18} />
                  </div>
                  <input
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('confirmPassword')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Ulangi password"
                    className="w-full pl-12 pr-12 py-3.5 rounded-xl transition-all focus:outline-none"
                    style={{ 
                      backgroundColor: colors.white,
                      border: focusedField === 'confirmPassword' 
                        ? `2px solid ${colors.accent}` 
                        : formData.confirmPassword 
                          ? passwordsMatch 
                            ? '2px solid #10B981' 
                            : '2px solid #EF4444'
                          : '1px solid rgba(46,64,87,0.15)',
                      color: colors.textPrimary,
                      boxShadow: focusedField === 'confirmPassword' ? `0 0 0 3px rgba(46,64,87,0.1)` : 'none'
                    }}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-lg transition-colors hover:bg-gray-100"
                    style={{ color: colors.textLight }}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {formData.confirmPassword && (
                  <p 
                    className="mt-2 text-xs flex items-center gap-1"
                    style={{ color: passwordsMatch ? '#10B981' : '#EF4444' }}
                  >
                    {passwordsMatch ? <Check size={12} /> : <X size={12} />}
                    {passwordsMatch ? 'Password cocok' : 'Password tidak cocok'}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl font-semibold transition-all hover:shadow-xl hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center gap-2 mt-6"
                style={{ 
                  backgroundColor: colors.accent,
                  color: colors.white
                }}
              >
                {loading ? (
                  <>
                    <div 
                      className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin"
                      style={{ borderColor: `${colors.white} transparent ${colors.white} ${colors.white}` }}
                    />
                    Memproses...
                  </>
                ) : (
                  <>
                    <UserPlus size={18} />
                    Daftar Sekarang
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center">
              <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(46,64,87,0.12)' }}></div>
              <span className="px-4 text-sm font-medium" style={{ color: colors.textLight }}>atau</span>
              <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(46,64,87,0.12)' }}></div>
            </div>

            {/* Google Signup */}
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 py-3.5 px-4 rounded-xl font-medium transition-all hover:shadow-md hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ 
                backgroundColor: colors.white,
                border: '1px solid rgba(46,64,87,0.15)',
                color: colors.textPrimary
              }}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              {loading ? 'Memproses...' : 'Daftar dengan Google'}
            </button>
          </div>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-sm" style={{ color: colors.textLight }}>
              Sudah punya akun?{' '}
              <Link 
                to="/login" 
                className="font-semibold hover:underline transition-colors"
                style={{ color: colors.accent }}
              >
                Masuk sekarang
              </Link>
            </p>
          </div>

          {/* Mobile Benefits */}
          <div className="lg:hidden mt-6 grid gap-3">
            {benefits.map((benefit, idx) => (
              <div 
                key={idx}
                className="flex items-center gap-3 p-3 rounded-xl"
                style={{ 
                  backgroundColor: colors.white,
                  border: '1px solid rgba(46,64,87,0.1)'
                }}
              >
                <span style={{ color: colors.accent }}>{benefit.icon}</span>
                <div>
                  <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                    {benefit.title}
                  </span>
                  <span className="text-xs ml-2" style={{ color: colors.textLight }}>
                    - {benefit.desc}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
