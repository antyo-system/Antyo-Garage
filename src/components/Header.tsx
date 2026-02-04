import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ChevronDown, Menu, X } from 'lucide-react'

const logo = new URL('../assets/logo.png', import.meta.url).href

export default function Header(){ 
  const { user, isAuthenticated, signOut } = useAuth()
  const navigate = useNavigate()
  const [showDropdown, setShowDropdown] = useState(false)
  const [showLayananDropdown, setShowLayananDropdown] = useState(false)
  const [showBisnisDropdown, setShowBisnisDropdown] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const mobileMenuRef = useRef<HTMLDivElement | null>(null)
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null)

  // WhatsApp CTA
  const waMessage = encodeURIComponent('Halo, saya tertarik dengan produk sabun. Mohon info lebih lanjut ya.')
  const waUrl = `https://wa.me/?text=${waMessage}`

  const handleLogout = async () => {
    await signOut()
    setShowDropdown(false)
    navigate('/')
  }

  // Close mobile menu on outside click or Escape key
  useEffect(() => {
    if (!mobileOpen) return

    // lock body scroll when menu open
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

    // focus first interactive element for accessibility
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
    <header className="bg-white shadow">
      <div className="container mx-auto p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-4">
            <img src={logo} alt="iagarage logo" className="w-14 h-14 object-contain" />
            <span className="text-2xl font-bold ">ia Garage Carwash </span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {/* Mobile toggle */}
          <button
            ref={mobileToggleRef}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            className="md:hidden p-2 rounded-md text-gray-700 hover:bg-gray-100"
          >
            <Menu size={20} className={`${mobileOpen ? 'hidden' : 'block'}`} />
            <X size={20} className={`${mobileOpen ? 'block' : 'hidden'}`} />
          </button>

          <nav className="hidden md:flex space-x-4 text-sm text-gray-600 items-center">
            <Link to="/" className="hover:text-gray-900">Home</Link>
            <Link to="/services" className="hover:text-gray-900 font-medium text-blue-600">Reservasi</Link>
            
            {/* Layanan Dropdown */}
            <div className="relative group">
              <button
                onMouseEnter={() => setShowLayananDropdown(true)}
                onMouseLeave={() => setShowLayananDropdown(false)}
                className="hover:text-gray-900 flex items-center gap-1 py-2"
              >
                Layanan
                <ChevronDown size={16} className={`transition-transform ${showLayananDropdown ? 'rotate-180' : ''}`} />
              </button>
              {showLayananDropdown && (
                <div
                  onMouseEnter={() => setShowLayananDropdown(true)}
                  onMouseLeave={() => setShowLayananDropdown(false)}
                  className="absolute left-0 mt-0 w-40 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
                >
                  <Link to="/produk" className="block px-4 py-2 text-gray-700 hover:bg-blue-50">
                    Produk
                  </Link>
                  <Link to="/training" className="block px-4 py-2 text-gray-700 hover:bg-blue-50">
                    Training
                  </Link>
                </div>
              )}
            </div>

            <Link to="/gallery" className="hover:text-gray-900">Blog & Galeri</Link>
            
            {/* Bisnis Dropdown */}
            <div className="relative group">
              <button
                onMouseEnter={() => setShowBisnisDropdown(true)}
                onMouseLeave={() => setShowBisnisDropdown(false)}
                className="hover:text-gray-900 flex items-center gap-1 py-2"
              >
                Bisnis
                <ChevronDown size={16} className={`transition-transform ${showBisnisDropdown ? 'rotate-180' : ''}`} />
              </button>
              {showBisnisDropdown && (
                <div
                  onMouseEnter={() => setShowBisnisDropdown(true)}
                  onMouseLeave={() => setShowBisnisDropdown(false)}
                  className="absolute left-0 mt-0 w-40 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
                >
                  <Link to="/franchise" className="block px-4 py-2 text-gray-700 hover:bg-blue-50">
                    Franchise
                  </Link>
                  <Link to="/about" className="block px-4 py-2 text-gray-700 hover:bg-blue-50">
                    About
                  </Link>
                  <Link to="/contact" className="block px-4 py-2 text-gray-700 hover:bg-blue-50">
                    Contact
                  </Link>
                </div>
              )}
            </div>
            
            {isAuthenticated && (
              <Link to="/dashboard" className="hover:text-gray-900 font-medium text-blue-600">
                Dashboard
              </Link>
            )}

            {/* Auth Section */}
            {isAuthenticated && user ? (
              <div className="relative ml-6">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center space-x-2 bg-blue-50 px-3 py-1 rounded-lg hover:bg-blue-100"
                >
                  <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                    {user.email?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span className="text-blue-600 font-medium max-w-xs truncate">
                    {user.user_metadata?.full_name || user.email}
                  </span>
                </button>
                
                {/* Dropdown Menu */}
                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <div className="p-3 border-b border-gray-200">
                      <p className="text-xs text-gray-600">Email</p>
                      <p className="font-medium truncate">{user.email}</p>
                    </div>
                    <button
                      onClick={() => {
                        navigate('/dashboard')
                        setShowDropdown(false)
                      }}
                      className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 text-sm"
                    >
                      📊 Dashboard
                    </button>
                    <button
                      onClick={() => {
                        navigate('/booking')
                        setShowDropdown(false)
                      }}
                      className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 text-sm"
                    >
                      📅 Booking Saya
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 text-sm font-medium border-t border-gray-200"
                    >
                      🚪 Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="ml-6">
                <Link to="/login" className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700 text-sm">
                  Login
                </Link>
              </div>
            )}

          </nav> 
        </div>
      </div>
      {mobileOpen && (
        <>
          <div className="fixed inset-0 bg-black/30 z-30" onClick={() => setMobileOpen(false)} aria-hidden="true" />

          <div id="mobile-menu" ref={mobileMenuRef} className="md:hidden fixed top-16 left-0 right-0 bg-white border-t shadow-md z-40" role="navigation" aria-label="Mobile menu">
            <div className="w-full px-4 py-4 space-y-3 overflow-x-hidden">
              <nav className="flex flex-col gap-1">
                <Link to="/" onClick={() => setMobileOpen(false)} className="block w-full text-gray-700 py-3 rounded-md hover:bg-gray-50">Home</Link>
                <Link to="/services" onClick={() => setMobileOpen(false)} className="block w-full text-blue-600 font-medium py-3 rounded-md hover:bg-gray-50">Reservasi</Link>

                <div className="pt-2">
                  <div className="text-gray-900 font-medium py-1">Layanan</div>
                  <Link to="/produk" onClick={() => setMobileOpen(false)} className="block w-full pl-3 text-gray-700 py-2 rounded-md hover:bg-gray-50">Produk</Link>
                  <Link to="/training" onClick={() => setMobileOpen(false)} className="block w-full pl-3 text-gray-700 py-2 rounded-md hover:bg-gray-50">Training</Link>
                </div>

                <Link to="/gallery" onClick={() => setMobileOpen(false)} className="block w-full text-gray-700 py-3 rounded-md hover:bg-gray-50">Blog & Galeri</Link>

                <div className="pt-2">
                  <div className="text-gray-900 font-medium py-1">Bisnis</div>
                  <Link to="/franchise" onClick={() => setMobileOpen(false)} className="block w-full pl-3 text-gray-700 py-2 rounded-md hover:bg-gray-50">Franchise</Link>
                  <Link to="/about" onClick={() => setMobileOpen(false)} className="block w-full pl-3 text-gray-700 py-2 rounded-md hover:bg-gray-50">About</Link>
                  <Link to="/contact" onClick={() => setMobileOpen(false)} className="block w-full pl-3 text-gray-700 py-2 rounded-md hover:bg-gray-50">Contact</Link>
                </div> 

                {isAuthenticated ? (
                  <>
                    <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="block w-full text-gray-700 py-3 rounded-md hover:bg-gray-50">Dashboard</Link>
                    <button onClick={() => { navigate('/booking'); setMobileOpen(false) }} className="block w-full text-gray-700 text-left py-3 rounded-md hover:bg-gray-50">📅 Booking Saya</button>
                    <button onClick={() => { handleLogout(); setMobileOpen(false) }} className="block w-full text-red-600 text-left py-3 rounded-md hover:bg-red-50">🚪 Logout</button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMobileOpen(false)} className="block w-full text-gray-700 py-3 rounded-md hover:bg-gray-50">Login</Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)} className="block w-full text-gray-700 py-3 rounded-md hover:bg-gray-50">Daftar</Link>
                  </>
                )}
              </nav>
            </div>
          </div>
        </>
      )}

      {/* Floating WhatsApp CTA */}
      <a href={waUrl} target="_blank" rel="noopener noreferrer" className="fixed right-4 bottom-4 z-50 flex items-center gap-3 bg-green-500 text-white px-4 py-3 rounded-full shadow-lg hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-300" aria-label="Chat via WhatsApp">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
          <path d="M20.52 3.48A11.95 11.95 0 0 0 12 1C6.48 1 2 5.48 2 11c0 1.9.5 3.67 1.44 5.27L2 23l6.86-1.76C10.25 21.4 11.12 21.5 12 21.5 17.52 21.5 22 17.02 22 11.5c0-1.02-.12-2.01-.35-2.98a.86.86 0 0 0-.03-.04z"/>
          <path d="M17.5 14.5c-.36-.18-2.13-1.05-2.45-1.17-.33-.12-.57-.18-.81.18-.23.36-.9 1.17-1.11 1.41-.2.25-.41.28-.76.09-.35-.19-1.47-.54-2.8-1.62-1.04-.81-1.74-1.81-1.94-2.16-.2-.35-.02-.54.15-.72.15-.15.33-.38.49-.57.16-.19.22-.33.33-.55.11-.22.06-.41-.03-.58-.09-.17-.81-1.95-1.11-2.67-.3-.72-.61-.62-.83-.63-.22-.01-.47-.01-.72-.01-.24 0-.63.09-.96.43-.33.34-1.26 1.23-1.26 3.01 0 1.78 1.29 3.5 1.47 3.74.18.25 2.55 4.05 6.18 5.68 3.63 1.62 4.21 1.24 4.97 1.16.77-.08 2.48-1.01 2.83-1.99.35-.98.35-1.82.25-1.99-.1-.18-.36-.28-.72-.46z"/>
        </svg>
        <span className="hidden sm:inline text-sm font-medium">Chat via WhatsApp</span>
      </a>

    </header>
  )
}
