import React, { useState } from 'react'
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

  const handleLogout = async () => {
    await signOut()
    setShowDropdown(false)
    navigate('/')
  }

  return (
    <header className="bg-white shadow">
      <div className="container mx-auto p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-4">
            <img src={logo} alt="iagarage logo" className="w-14 h-14 object-contain" />
            <span className="text-2xl font-bold lowercase">iagarage</span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-label="Toggle menu"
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
              <div className="ml-6 space-x-2">
                <Link to="/login" className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700 text-sm">
                  Login
                </Link>
                <Link to="/register" className="border border-blue-600 text-blue-600 px-4 py-1 rounded hover:bg-blue-50 text-sm">
                  Daftar
                </Link>
              </div>
            )}
          </nav>
        </div>

      {mobileOpen && (
        <div className="md:hidden w-full bg-white border-t shadow-md z-40">
          <div className="w-full px-4 py-4 space-y-3">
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
      )}
      </div>
    </header>
  )
}
