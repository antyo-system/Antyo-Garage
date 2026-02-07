import React from 'react'

// 🎨 Color Palette
const colors = {
  base: '#FFFBDB',      // Off-white hangat - 60-70%
  text: '#000000',      // Primary text - 20-25%
  textMuted: 'rgba(0,0,0,0.85)', // Body text (softer)
  textLight: 'rgba(0,0,0,0.6)',  // Secondary text
  accent: '#2E4057',    // Deep muted blue - 5-10%
  accentHover: '#1D2A3A', // Darker accent for hover
}

export default function Footer(){
  return (
    <footer style={{ backgroundColor: colors.base }} className="border-t" >
      <div className="container mx-auto p-4">
        <div className="text-center text-sm mb-2" style={{ color: colors.textMuted }}>
          Jl Pulau Singkap 7 Sukabumi, Bandar Lampung • Cuci cepat, bersih, dan terpercaya.
        </div>
        <div className="text-center text-sm mb-4" style={{ color: colors.textLight }}>
          Jam buka 08.00 – 22.00 setiap hari
        </div>

        <div className="text-center text-sm mb-3" style={{ color: colors.textLight }}>
          © {new Date().getFullYear()} Antyo Garage Carwash
        </div>
        <div className="text-center text-xs" style={{ color: colors.textLight }}>
          Powered by{' '}
          <a
            href="https://lampungnew.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline hover:opacity-70 transition-opacity"
            style={{ color: colors.accent }}
          >
            Lampung NEW
          </a>
        </div>
      </div>
    </footer>
  )
}
