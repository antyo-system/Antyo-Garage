import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const verifyToken = async () => {
      const token = searchParams.get('token')
      
      if (!token) {
        setStatus('error')
        setMessage('Token verifikasi tidak ditemukan')
        return
      }

      if (!supabase) {
        setStatus('error')
        setMessage('Supabase tidak terkonfigurasi')
        return
      }

      try {
        // Verify email dengan Supabase menggunakan callback token
        const { data, error } = await supabase.auth.verifyOtp({
          token_hash: token,
          type: 'email'
        })

        if (error) {
          throw error
        }

        setStatus('success')
        setMessage('Email berhasil diverifikasi! Anda akan diarahkan ke halaman login...')
        
        // Redirect ke login setelah 3 detik
        setTimeout(() => {
          navigate('/login', { 
            state: { message: 'Email berhasil diverifikasi. Silakan login.' }
          })
        }, 3000)
      } catch (error: any) {
        console.error('Verification error:', error)
        setStatus('error')
        setMessage(error.message || 'Verifikasi gagal. Token mungkin sudah kadaluarsa.')
      }
    }

    verifyToken()
  }, [searchParams, navigate])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        {status === 'loading' && (
          <>
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Memverifikasi Email...</h2>
            <p className="text-gray-600">Mohon tunggu sebentar</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="text-6xl mb-4">✅</div>
            <h2 className="text-2xl font-bold text-green-600 mb-2">Berhasil!</h2>
            <p className="text-gray-700">{message}</p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="text-6xl mb-4">❌</div>
            <h2 className="text-2xl font-bold text-red-600 mb-2">Gagal</h2>
            <p className="text-gray-700 mb-6">{message}</p>
            <button
              onClick={() => navigate('/register')}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Daftar Ulang
            </button>
          </>
        )}
      </div>
    </div>
  )
}
