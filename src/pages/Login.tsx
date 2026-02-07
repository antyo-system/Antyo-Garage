import React, { useState, useEffect } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { checkRateLimit } from '../lib/rateLimit'
import { Mail, Lock, LogIn, AlertCircle, CheckCircle, Eye, EyeOff, Shield, Clock, Star, Car } from 'lucide-react'

// Color Palette FINAL
const colors = {
  base: '#FFFBDB',
  text: '#000000',
  textPrimary: 'rgba(0,0,0,0.85)',
  textLight: 'rgba(0,0,0,0.6)',
  accent: '#2E4057',
  white: '#FFFFFF',
}

// Trust features
const features = [
  { icon: <Shield size={20} />, text: 'Data Aman & Terenkripsi' },
  { icon: <Clock size={20} />, text: 'Booking Cepat < 2 Menit' },
  { icon: <Star size={20} />, text: '4.9 Rating dari 12,500+ Pelanggan' },
  { icon: <Car size={20} />, text: '25,000+ Kendaraan Terlayani' },
]

export default function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    website: ''
  })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [focusedField, setFocusedField] = useState<string | null>(null)

  const navigate = useNavigate()
  const location = useLocation()
  const { signIn, signInWithGoogle, isAuthenticated } = useAuth()

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/booking')
    }
  }, [isAuthenticated, navigate])

  // Show success message from register
  useEffect(() => {
    const state = location.state as any
    if (state?.message) {
      setSuccessMessage(state.message)
      const timer = setTimeout(() => setSuccessMessage(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [location])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.website) {
      setError('Permintaan ditolak')
      return
    }

    const rate = checkRateLimit('login', 5, 10 * 60 * 1000)
    if (!rate.allowed) {
      const seconds = Math.ceil(rate.retryAfterMs / 1000)
      setError(`Terlalu banyak percobaan. Coba lagi dalam ${seconds} detik.`)
      return
    }

    if (!formData.email.trim() || !formData.password) {
      setError('Email dan password tidak boleh kosong')
      return
    }

    setLoading(true)
    setError(null)

    const { error: loginError } = await signIn(formData.email, formData.password)

    if (loginError) {
      setError(loginError)
      setLoading(false)
    } else {
      navigate('/booking')
    }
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

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: colors.base }}>
      {/* Left Side - Branding (Hidden on mobile) */}
      <div 
        className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden"
        style={{ 
          background: `linear-gradient(135deg, ${colors.accent} 0%, #1a2a3a 100%)`
        }}
      >
        {/* Decorative circles */}
        <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full opacity-10" style={{ backgroundColor: colors.base }} />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full opacity-10" style={{ backgroundColor: colors.base }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full opacity-5" style={{ backgroundColor: colors.base }} />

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
              Cuci Mobil Premium<br />
              <span style={{ color: colors.base }}>Tanpa Ribet</span>
            </h2>
            <p className="text-lg opacity-80" style={{ color: colors.white }}>
              Booking online, bayar mudah, kendaraan bersih maksimal.
            </p>
          </div>

          {/* Features */}
          <div className="space-y-4">
            {features.map((feature, idx) => (
              <div 
                key={idx}
                className="flex items-center gap-4 p-4 rounded-xl transition-all hover:translate-x-2"
                style={{ 
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  backdropFilter: 'blur(10px)'
                }}
              >
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: 'rgba(255,251,219,0.2)' }}
                >
                  <span style={{ color: colors.base }}>{feature.icon}</span>
                </div>
                <span className="font-medium" style={{ color: colors.white }}>
                  {feature.text}
                </span>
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
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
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
          <div className="mb-8">
            <h1 
              className="text-3xl font-bold mb-2"
              style={{ color: colors.text }}
            >
              Masuk ke Akun
            </h1>
            <p style={{ color: colors.textLight }}>
              Selamat datang kembali! Silakan masuk untuk melanjutkan.
            </p>
          </div>

          {/* Alerts */}
          {successMessage && (
            <div 
              className="mb-6 rounded-xl p-4 flex items-start gap-3 animate-fadeIn"
              style={{ 
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.3)'
              }}
            >
              <CheckCircle size={20} style={{ color: '#10B981', flexShrink: 0, marginTop: 2 }} />
              <p className="text-sm" style={{ color: '#059669' }}>{successMessage}</p>
            </div>
          )}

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

          {/* Login Card */}
          <div 
            className="rounded-2xl p-6 md:p-8"
            style={{ 
              backgroundColor: colors.white,
              boxShadow: '0 4px 24px rgba(46,64,87,0.12)',
              border: '1px solid rgba(46,64,87,0.08)'
            }}
          >
            <form onSubmit={handleSubmit} className="space-y-5">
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

              {/* Email */}
              <div>
                <label 
                  htmlFor="email" 
                  className="block text-sm font-medium mb-2"
                  style={{ color: colors.textPrimary }}
                >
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
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="nama@email.com"
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl transition-all focus:outline-none focus:ring-2"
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
                <label 
                  htmlFor="password" 
                  className="block text-sm font-medium mb-2"
                  style={{ color: colors.textPrimary }}
                >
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
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Masukkan password"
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
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl font-semibold transition-all hover:shadow-xl hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center gap-2"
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
                    <LogIn size={18} />
                    Masuk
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

            {/* Google Login */}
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
              {loading ? 'Memproses...' : 'Masuk dengan Google'}
            </button>
          </div>

          {/* Register Link */}
          <div className="mt-6 text-center">
            <p className="text-sm" style={{ color: colors.textLight }}>
              Belum punya akun?{' '}
              <Link 
                to="/register" 
                className="font-semibold hover:underline transition-colors"
                style={{ color: colors.accent }}
              >
                Daftar sekarang
              </Link>
            </p>
          </div>

          {/* Mobile Features */}
          <div className="lg:hidden mt-8 grid grid-cols-2 gap-3">
            {features.slice(0, 2).map((feature, idx) => (
              <div 
                key={idx}
                className="flex items-center gap-2 p-3 rounded-xl"
                style={{ 
                  backgroundColor: colors.white,
                  border: '1px solid rgba(46,64,87,0.1)'
                }}
              >
                <span style={{ color: colors.accent }}>{feature.icon}</span>
                <span className="text-xs font-medium" style={{ color: colors.textPrimary }}>
                  {feature.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
