import React from 'react'

export default function Footer(){
  return (
    <footer className="bg-white border-t">
      <div className="container mx-auto p-4">
        <div className="text-center text-sm text-gray-700 mb-2">
          Jl Pulau Singkap 7 Sukabumi, Bandar Lampung • Cuci cepat, bersih, dan terpercaya.
        </div>
        <div className="text-center text-sm text-gray-600 mb-4">
          Jam buka 08.00 – 22.00 setiap hari
        </div>

        <div className="text-center text-sm text-gray-500 mb-3">
          © {new Date().getFullYear()} iagarage Carwash
        </div>
        <div className="text-center text-xs text-gray-400">
          Powered by{' '}
          <a
            href="https://lampungnew.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-700 font-medium underline"
          >
            Lampung NEW
          </a>
        </div>
      </div>
    </footer>
  )
}
