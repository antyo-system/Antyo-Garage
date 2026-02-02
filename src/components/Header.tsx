import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Header(){
  const { user, isAuthenticated, signOut } = useAuth()
  const navigate = useNavigate()
  const [showDropdown, setShowDropdown] = useState(false)

  const handleLogout = async () => {
    await signOut()
    setShowDropdown(false)
    navigate('/')
  }

  return (
    <header className="bg-white shadow">
      <div className="container mx-auto p-4 flex items-center justify-between">
        <div className="text-xl font-bold"><Link to="/">IA Garage Carwash</Link></div>
        <nav className="space-x-4 text-sm text-gray-600 flex items-center">
          <Link to="/" className="hover:text-gray-900">Home</Link>
          <Link to="/services" className="hover:text-gray-900 font-medium text-blue-600">Reservasi</Link>
          <Link to="/gallery" className="hover:text-gray-900">Blog & Galeri</Link>
          <Link to="/about" className="hover:text-gray-900">About</Link>
          <Link to="/contact" className="hover:text-gray-900">Contact</Link>
          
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
    </header>
  )
}
