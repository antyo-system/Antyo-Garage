import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import Services from './pages/Services'
import Booking from './pages/Booking'
import Gallery from './pages/Gallery'
import About from './pages/About'
import Contact from './pages/Contact'
import Login from './pages/Login'
import Register from './pages/Register'
import PaymentStatus from './pages/PaymentStatus'
import Franchise from './pages/Franchise'
import Product from './pages/Product'
import Training from './pages/Training'
import Blog from './pages/Blog'
import ProtectedRoute from './components/ProtectedRoute'
import DashboardUser from './pages/DashboardUser'
import DashboardAdmin from './pages/DashboardAdmin'
import VerifyEmail from './pages/VerifyEmail'

// Error Boundary Component
class ErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean, error: any}> {
  constructor(props: any) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error }
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error('❌ React Error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', color: 'red', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
          <h1>❌ Oops! Terjadi error</h1>
          <p>{this.state.error?.toString()}</p>
          <button onClick={() => window.location.reload()} style={{ padding: '10px 20px', cursor: 'pointer' }}>
            Reload Halaman
          </button>
        </div>
      )
    }

    return this.props.children
  }
}

export default function App(){
  return (
    <ErrorBoundary>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#FFFBDB' }}>
            <Header />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<Home/>} />
                <Route path="/services" element={<Services/>} />
                <Route path="/booking" element={<Booking/>} />
                <Route path="/payment-status" element={<PaymentStatus/>} />
                <Route path="/gallery" element={<Gallery/>} />
                <Route path="/produk" element={<Product/>} />
                <Route path="/training" element={<Training/>} />
                <Route path="/blog" element={<Blog/>} />
                <Route path="/franchise" element={<Franchise/>} />
                <Route path="/about" element={<About/>} />
                <Route path="/contact" element={<Contact/>} />
                <Route path="/login" element={<Login/>} />
                <Route path="/register" element={<Register/>} />
                <Route path="/verify-email" element={<VerifyEmail/>} />
                
                {/* Dashboard Routes */}
                <Route path="/dashboard" element={<ProtectedRoute requiredRole="user"><DashboardUser /></ProtectedRoute>} />
                <Route path="/dashboard-admin" element={<ProtectedRoute requiredRole="admin"><DashboardAdmin /></ProtectedRoute>} />
              </Routes>
            </main>
            <Footer />
          </div>
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  )
}
