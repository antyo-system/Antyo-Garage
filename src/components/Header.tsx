import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ChevronDown, Menu, X } from 'lucide-react'

const logo = new URL('../assets/logo.png', import.meta.url).href

// 🎨 Color Palette
const colors = {
  base: '#FFFBDB',      // Off-white hangat - 60-70%
  text: '#000000',      // Primary text - 20-25%
  textMuted: 'rgba(0,0,0,0.85)', // Body text (softer)
  textLight: 'rgba(0,0,0,0.6)',  // Secondary text
  accent: '#2E4057',    // Deep muted blue - 5-10%
  accentHover: '#1D2A3A', // Darker accent for hover
  accentLight: 'rgba(46,64,87,0.08)', // Light accent background
  pillBg: 'rgba(0,0,0,0.04)', // Pill background
}

export default function Header() {
  const { user, isAuthenticated, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showDropdown, setShowDropdown] = useState(false)
  const [showServiceDropdown, setShowServiceDropdown] = useState(false)
  const [showBisnisDropdown, setShowBisnisDropdown] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const mobileMenuRef = useRef<HTMLDivElement | null>(null)
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null)
  const serviceDropdownRef = useRef<HTMLDivElement | null>(null)
  const bisnisDropdownRef = useRef<HTMLDivElement | null>(null)

  // WhatsApp CTA
  const waMessage = encodeURIComponent('Halo, saya tertarik dengan produk sabun. Mohon info lebih lanjut ya.')
  const waUrl = `https://wa.me/?text=${waMessage}`

  const handleLogout = async () => {
    await signOut()
    setShowDropdown(false)
    navigate('/')
  }

  // Check if current path matches
  const isActive = (path: string) => location.pathname === path

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (serviceDropdownRef.current && !serviceDropdownRef.current.contains(e.target as Node)) {
        setShowServiceDropdown(false)
      }
      if (bisnisDropdownRef.current && !bisnisDropdownRef.current.contains(e.target as Node)) {
        setShowBisnisDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Close mobile menu on outside click or Escape key
  useEffect(() => {
    if (!mobileOpen) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }

    const onDown = (e: MouseEvent | TouchEvent) => {
      const t = e.target as Node
      if (
        mobileMenuRef.current && !mobileMenuRef.current.contains(t) &&
        mobileToggleRef.current && !mobileToggleRef.current.contains(t)
      ) {
        setMobileOpen(false)
      }
    }

    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('touchstart', onDown)

    const first = mobileMenuRef.current?.querySelector('a,button') as HTMLElement | null
    first?.focus()

    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('touchstart', onDown)
      document.body.style.overflow = prevOverflow
    }
  }, [mobileOpen])

  return (
    <header style={{ backgroundColor: colors.base }} className="sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* LEFT: Logo */}
          <div className="flex-shrink-0">
            <Link to="/" className="flex items-center gap-3">
              <img src={logo} alt="iagarage logo" className="w-12 h-12 object-contain" />
            </Link>
          </div>

          {/* CENTER: Navigation Pill */}
          <nav className="hidden lg:flex items-center">
            <div 
              className="flex items-center gap-1 px-2 py-2 rounded-full shadow-sm border"
              style={{ backgroundColor: '#fff', borderColor: 'rgba(0,0,0,0.08)' }}
            >
              {/* Beranda */}
              <Link 
                to="/" 
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  isActive('/') ? 'bg-gray-100' : 'hover:bg-gray-50'
                }`}
                style={{ color: colors.text }}
              >
                Beranda
              </Link>

              {/* Service Dropdown */}
              <div className="relative" ref={serviceDropdownRef}>
                <button
                  onClick={() => {
                    setShowServiceDropdown(!showServiceDropdown)
                    setShowBisnisDropdown(false)
                  }}
                  className={`flex items-center gap-1 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                    ['/services', '/produk', '/training'].some(p => isActive(p)) ? 'bg-gray-100' : 'hover:bg-gray-50'
                  }`}
                  style={{ color: colors.text }}
                >
                  Service
                  <ChevronDown 
                    size={14} 
                    className={`transition-transform duration-200 ${showServiceDropdown ? 'rotate-180' : ''}`} 
                  />
                </button>
                
                {showServiceDropdown && (
                  <div 
                    className="absolute top-full left-0 mt-2 w-48 rounded-xl shadow-lg border overflow-hidden"
                    style={{ backgroundColor: '#fff', borderColor: 'rgba(0,0,0,0.08)' }}
                  >
                    <Link 
                      to="/services" 
                      onClick={() => setShowServiceDropdown(false)}
                      className="block px-4 py-3 text-sm hover:bg-gray-50 transition-colors"
                      style={{ color: colors.text }}
                    >
                      <span className="font-medium">Reservasi</span>
                      <p className="text-xs mt-0.5" style={{ color: colors.textLight }}>Booking layanan cuci</p>
                    </Link>
                    <Link 
                      to="/produk" 
                      onClick={() => setShowServiceDropdown(false)}
                      className="block px-4 py-3 text-sm hover:bg-gray-50 transition-colors border-t"
                      style={{ color: colors.text, borderColor: 'rgba(0,0,0,0.05)' }}
                    >
                      <span className="font-medium">Produk</span>
                      <p className="text-xs mt-0.5" style={{ color: colors.textLight }}>Produk perawatan mobil</p>
                    </Link>
                    <Link 
                      to="/training" 
                      onClick={() => setShowServiceDropdown(false)}
                      className="block px-4 py-3 text-sm hover:bg-gray-50 transition-colors border-t"
                      style={{ color: colors.text, borderColor: 'rgba(0,0,0,0.05)' }}
                    >
                      <span className="font-medium">Kelas</span>
                      <p className="text-xs mt-0.5" style={{ color: colors.textLight }}>Pelatihan detailing</p>
                    </Link>
                  </div>
                )}
              </div>

              {/* Blog */}
              <Link 
                to="/gallery" 
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  isActive('/gallery') ? 'bg-gray-100' : 'hover:bg-gray-50'
                }`}
                style={{ color: colors.text }}
              >
                Blog
              </Link>

              {/* Bisnis Dropdown */}
              <div className="relative" ref={bisnisDropdownRef}>
                <button
                  onClick={() => {
                    setShowBisnisDropdown(!showBisnisDropdown)
                    setShowServiceDropdown(false)
                  }}
                  className={`flex items-center gap-1 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                    ['/franchise', '/about', '/contact'].some(p => isActive(p)) ? 'bg-gray-100' : 'hover:bg-gray-50'
                  }`}
                  style={{ color: colors.text }}
                >
                  Bisnis
                  <ChevronDown 
                    size={14} 
                    className={`transition-transform duration-200 ${showBisnisDropdown ? 'rotate-180' : ''}`} 
                  />
                </button>
                
                {showBisnisDropdown && (
                  <div 
                    className="absolute top-full left-0 mt-2 w-48 rounded-xl shadow-lg border overflow-hidden"
                    style={{ backgroundColor: '#fff', borderColor: 'rgba(0,0,0,0.08)' }}
                  >
                    <Link 
                      to="/franchise" 
                      onClick={() => setShowBisnisDropdown(false)}
                      className="block px-4 py-3 text-sm hover:bg-gray-50 transition-colors"
                      style={{ color: colors.text }}
                    >
                      <span className="font-medium">Franchise</span>
                      <p className="text-xs mt-0.5" style={{ color: colors.textLight }}>Peluang kemitraan</p>
                    </Link>
                    <Link 
                      to="/about" 
                      onClick={() => setShowBisnisDropdown(false)}
                      className="block px-4 py-3 text-sm hover:bg-gray-50 transition-colors border-t"
                      style={{ color: colors.text, borderColor: 'rgba(0,0,0,0.05)' }}
                    >
                      <span className="font-medium">About</span>
                      <p className="text-xs mt-0.5" style={{ color: colors.textLight }}>Tentang kami</p>
                    </Link>
                    <Link 
                      to="/contact" 
                      onClick={() => setShowBisnisDropdown(false)}
                      className="block px-4 py-3 text-sm hover:bg-gray-50 transition-colors border-t"
                      style={{ color: colors.text, borderColor: 'rgba(0,0,0,0.05)' }}
                    >
                      <span className="font-medium">Contact</span>
                      <p className="text-xs mt-0.5" style={{ color: colors.textLight }}>Hubungi kami</p>
                    </Link>
                  </div>
                )}
              </div>

              {/* Book Now CTA inside pill */}
              <Link
                to="/services"
                className="ml-1 px-5 py-2 rounded-full text-sm font-medium text-white transition-all duration-200 hover:opacity-90"
                style={{ backgroundColor: colors.accent }}
              >
                Book Now
              </Link>
            </div>
          </nav>

          {/* RIGHT: Auth Section */}
          <div className="flex items-center gap-3">
            {/* Desktop Auth */}
            <div className="hidden lg:flex items-center gap-3">
              {isAuthenticated && user ? (
                <div className="relative">
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="flex items-center gap-2 px-3 py-2 rounded-full transition-all hover:bg-gray-100"
                  >
                    <div 
                      className="w-8 h-8 text-white rounded-full flex items-center justify-center text-sm font-bold" 
                      style={{ backgroundColor: colors.accent }}
                    >
                      {user.email?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span className="text-sm font-medium max-w-[120px] truncate" style={{ color: colors.text }}>
                      {user.user_metadata?.full_name || user.email?.split('@')[0]}
                    </span>
                    <ChevronDown size={14} style={{ color: colors.textLight }} />
                  </button>

                  {showDropdown && (
                    <div 
                      className="absolute right-0 mt-2 w-56 rounded-xl shadow-lg border overflow-hidden"
                      style={{ backgroundColor: '#fff', borderColor: 'rgba(0,0,0,0.08)' }}
                    >
                      <div className="px-4 py-3 border-b" style={{ borderColor: 'rgba(0,0,0,0.05)' }}>
                        <p className="text-xs" style={{ color: colors.textLight }}>Logged in as</p>
                        <p className="text-sm font-medium truncate" style={{ color: colors.text }}>{user.email}</p>
                      </div>
                      <button
                        onClick={() => { navigate('/dashboard'); setShowDropdown(false) }}
                        className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 transition-colors flex items-center gap-2"
                        style={{ color: colors.text }}
                      >
                        <span>📊</span> Dashboard
                      </button>
                      <button
                        onClick={() => { navigate('/booking'); setShowDropdown(false) }}
                        className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 transition-colors flex items-center gap-2 border-t"
                        style={{ color: colors.text, borderColor: 'rgba(0,0,0,0.05)' }}
                      >
                        <span>📅</span> Booking Saya
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-3 text-sm font-medium hover:bg-red-50 transition-colors flex items-center gap-2 border-t text-red-600"
                        style={{ borderColor: 'rgba(0,0,0,0.05)' }}
                      >
                        <span>🚪</span> Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 border-2 hover:bg-gray-50"
                  style={{ color: colors.accent, borderColor: colors.accent }}
                >
                  Login
                </Link>
              )}
            </div>

            {/* Mobile toggle */}
            <button
              ref={mobileToggleRef}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
              className="lg:hidden p-2 rounded-full hover:bg-gray-100 transition-colors"
              style={{ color: colors.text }}
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <>
          <div className="fixed inset-0 bg-black/30 z-30 lg:hidden" onClick={() => setMobileOpen(false)} aria-hidden="true" />

          <div 
            id="mobile-menu" 
            ref={mobileMenuRef} 
            className="lg:hidden fixed top-20 left-0 right-0 border-t shadow-lg z-40 max-h-[calc(100vh-5rem)] overflow-y-auto" 
            style={{ backgroundColor: colors.base, borderColor: 'rgba(0,0,0,0.1)' }} 
            role="navigation" 
            aria-label="Mobile menu"
          >
            <div className="px-4 py-6 space-y-1">
              {/* Beranda */}
              <Link 
                to="/" 
                onClick={() => setMobileOpen(false)} 
                className={`block px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                  isActive('/') ? 'bg-white shadow-sm' : 'hover:bg-white/50'
                }`}
                style={{ color: colors.text }}
              >
                Beranda
              </Link>

              {/* Service Section */}
              <div className="pt-2">
                <p className="px-4 py-2 text-xs font-semibold uppercase tracking-wider" style={{ color: colors.textLight }}>
                  Service
                </p>
                <Link 
                  to="/services" 
                  onClick={() => setMobileOpen(false)} 
                  className={`block px-4 py-3 rounded-xl text-base transition-colors ${
                    isActive('/services') ? 'bg-white shadow-sm font-medium' : 'hover:bg-white/50'
                  }`}
                  style={{ color: colors.text }}
                >
                  Reservasi
                </Link>
                <Link 
                  to="/produk" 
                  onClick={() => setMobileOpen(false)} 
                  className={`block px-4 py-3 rounded-xl text-base transition-colors ${
                    isActive('/produk') ? 'bg-white shadow-sm font-medium' : 'hover:bg-white/50'
                  }`}
                  style={{ color: colors.text }}
                >
                  Produk
                </Link>
                <Link 
                  to="/training" 
                  onClick={() => setMobileOpen(false)} 
                  className={`block px-4 py-3 rounded-xl text-base transition-colors ${
                    isActive('/training') ? 'bg-white shadow-sm font-medium' : 'hover:bg-white/50'
                  }`}
                  style={{ color: colors.text }}
                >
                  Kelas
                </Link>
              </div>

              {/* Blog */}
              <Link 
                to="/gallery" 
                onClick={() => setMobileOpen(false)} 
                className={`block px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                  isActive('/gallery') ? 'bg-white shadow-sm' : 'hover:bg-white/50'
                }`}
                style={{ color: colors.text }}
              >
                Blog
              </Link>

              {/* Bisnis Section */}
              <div className="pt-2">
                <p className="px-4 py-2 text-xs font-semibold uppercase tracking-wider" style={{ color: colors.textLight }}>
                  Bisnis
                </p>
                <Link 
                  to="/franchise" 
                  onClick={() => setMobileOpen(false)} 
                  className={`block px-4 py-3 rounded-xl text-base transition-colors ${
                    isActive('/franchise') ? 'bg-white shadow-sm font-medium' : 'hover:bg-white/50'
                  }`}
                  style={{ color: colors.text }}
                >
                  Franchise
                </Link>
                <Link 
                  to="/about" 
                  onClick={() => setMobileOpen(false)} 
                  className={`block px-4 py-3 rounded-xl text-base transition-colors ${
                    isActive('/about') ? 'bg-white shadow-sm font-medium' : 'hover:bg-white/50'
                  }`}
                  style={{ color: colors.text }}
                >
                  About
                </Link>
                <Link 
                  to="/contact" 
                  onClick={() => setMobileOpen(false)} 
                  className={`block px-4 py-3 rounded-xl text-base transition-colors ${
                    isActive('/contact') ? 'bg-white shadow-sm font-medium' : 'hover:bg-white/50'
                  }`}
                  style={{ color: colors.text }}
                >
                  Contact
                </Link>
              </div>

              {/* Divider */}
              <div className="my-4 border-t" style={{ borderColor: 'rgba(0,0,0,0.1)' }} />

              {/* Auth Section Mobile */}
              {isAuthenticated && user ? (
                <div className="space-y-1">
                  <div className="px-4 py-3 flex items-center gap-3">
                    <div 
                      className="w-10 h-10 text-white rounded-full flex items-center justify-center text-base font-bold" 
                      style={{ backgroundColor: colors.accent }}
                    >
                      {user.email?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <p className="text-sm font-medium" style={{ color: colors.text }}>
                        {user.user_metadata?.full_name || user.email?.split('@')[0]}
                      </p>
                      <p className="text-xs" style={{ color: colors.textLight }}>{user.email}</p>
                    </div>
                  </div>
                  <Link 
                    to="/dashboard" 
                    onClick={() => setMobileOpen(false)}
                    className="block px-4 py-3 rounded-xl text-base hover:bg-white/50 transition-colors"
                    style={{ color: colors.text }}
                  >
                    📊 Dashboard
                  </Link>
                  <Link 
                    to="/booking" 
                    onClick={() => setMobileOpen(false)}
                    className="block px-4 py-3 rounded-xl text-base hover:bg-white/50 transition-colors"
                    style={{ color: colors.text }}
                  >
                    📅 Booking Saya
                  </Link>
                  <button 
                    onClick={() => { handleLogout(); setMobileOpen(false) }}
                    className="w-full text-left px-4 py-3 rounded-xl text-base text-red-600 hover:bg-red-50 transition-colors"
                  >
                    🚪 Logout
                  </button>
                </div>
              ) : (
                <div className="space-y-3 px-4 pt-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="block w-full py-3 rounded-full text-center text-base font-medium transition-colors border-2"
                    style={{ color: colors.accent, borderColor: colors.accent }}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="block w-full py-3 rounded-full text-center text-base font-medium text-white transition-colors"
                    style={{ backgroundColor: colors.accent }}
                  >
                    Daftar
                  </Link>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Floating WhatsApp CTA */}
      <a 
        href={waUrl} 
        target="_blank" 
        rel="noopener noreferrer" 
        className="fixed right-4 bottom-4 z-50 flex items-center gap-3 bg-green-500 text-white px-4 py-3 rounded-full shadow-lg hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-300 transition-colors" 
        aria-label="Chat via WhatsApp"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
          <path d="M20.52 3.48A11.95 11.95 0 0 0 12 1C6.48 1 2 5.48 2 11c0 1.9.5 3.67 1.44 5.27L2 23l6.86-1.76C10.25 21.4 11.12 21.5 12 21.5 17.52 21.5 22 17.02 22 11.5c0-1.02-.12-2.01-.35-2.98a.86.86 0 0 0-.03-.04z"/>
          <path d="M17.5 14.5c-.36-.18-2.13-1.05-2.45-1.17-.33-.12-.57-.18-.81.18-.23.36-.9 1.17-1.11 1.41-.2.25-.41.28-.76.09-.35-.19-1.47-.54-2.8-1.62-1.04-.81-1.74-1.81-1.94-2.16-.2-.35-.02-.54.15-.72.15-.15.33-.38.49-.57.16-.19.22-.33.33-.55.11-.22.06-.41-.03-.58-.09-.17-.81-1.95-1.11-2.67-.3-.72-.61-.62-.83-.63-.22-.01-.47-.01-.72-.01-.24 0-.63.09-.96.43-.33.34-1.26 1.23-1.26 3.01 0 1.78 1.29 3.5 1.47 3.74.18.25 2.55 4.05 6.18 5.68 3.63 1.62 4.21 1.24 4.97 1.16.77-.08 2.48-1.01 2.83-1.99.35-.98.35-1.82.25-1.99-.1-.18-.36-.28-.72-.46z"/>
        </svg>
        <span className="hidden sm:inline text-sm font-medium">Chat via WhatsApp</span>
      </a>
    </header>
  )
}
