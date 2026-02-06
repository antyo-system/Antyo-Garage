import React, { useState } from 'react'

// Color Palette FINAL
const defaultColors = {
  base: '#FFFBDB',           // Off-white hangat - background
  text: '#000000',           // Hitam absolut - heading
  textPrimary: 'rgba(0,0,0,0.85)', // Body text dengan opacity
  textLight: 'rgba(0,0,0,0.6)',    // Text sekunder
  accent: '#2E4057',         // Deep muted blue - CTA
  white: '#FFFFFF',          // Utility only - text di atas accent
}

interface ColorPalette {
  base: string
  text: string
  textPrimary: string
  textLight: string
  accent: string
  white: string
}

interface ServiceCardProps {
  id: string
  name: string
  price: number
  duration: number
  description: string
  vehicleType: string
  onBookClick: (serviceId: string) => void
  isSelected?: boolean
  colors?: ColorPalette
}

export default function ServiceCard({
  id,
  name,
  price,
  duration,
  description,
  vehicleType,
  onBookClick,
  isSelected = false,
  colors = defaultColors,
}: ServiceCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div
      className="rounded-2xl p-6 transition-all duration-300 flex flex-col h-full"
      style={{
        backgroundColor: colors.white,
        border: isSelected 
          ? `2px solid ${colors.accent}` 
          : '1px solid rgba(46,64,87,0.12)',
        boxShadow: isHovered 
          ? '0 8px 24px -8px rgba(46,64,87,0.18)' 
          : '0 1px 4px -1px rgba(46,64,87,0.06)',
        transform: isHovered ? 'translateY(-3px)' : 'translateY(0)',
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <h3 
          className="text-lg font-bold leading-tight"
          style={{ color: colors.text }}
        >
          {name}
        </h3>
        {/* Vehicle Badge - subtle */}
        <span 
          className="flex-shrink-0 text-xs font-medium px-2 py-0.5 rounded"
          style={{ 
            backgroundColor: 'rgba(46,64,87,0.08)',
            color: colors.accent
          }}
        >
          {vehicleType === 'mobil' ? '🚗' : '🏍️'}
        </span>
      </div>

      {/* Price - Prominent */}
      <div 
        className="text-2xl font-bold mb-2"
        style={{ color: colors.accent }}
      >
        Rp {price.toLocaleString('id-ID')}
      </div>

      {/* Duration - Inline */}
      <div 
        className="flex items-center gap-1.5 text-sm mb-4"
        style={{ color: colors.textLight }}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>{duration} menit</span>
      </div>

      {/* Description */}
      <p 
        className="text-sm leading-relaxed flex-grow mb-6"
        style={{ color: colors.textPrimary }}
      >
        {description}
      </p>

      {/* CTA Button - Accent with White text */}
      <button
        onClick={() => onBookClick(id)}
        className="w-full py-3 px-4 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2"
        style={{
          backgroundColor: colors.accent,
          color: colors.white,
          boxShadow: isHovered ? '0 4px 12px -2px rgba(46,64,87,0.4)' : 'none',
        }}
      >
        {isSelected ? (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Terpilih
          </>
        ) : (
          <>
            Pilih Paket
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </>
        )}
      </button>
    </div>
  )
}
