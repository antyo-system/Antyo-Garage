import React, { useState, useRef } from 'react'

interface ServiceCardProps {
  id: string
  name: string
  price: number
  duration: string
  description: string
  features: string[]
  onBookClick: (serviceId: string) => void
  isSelected?: boolean
}

export default function ServiceCard({
  id,
  name,
  price,
  duration,
  description,
  features,
  onBookClick,
  isSelected = false,
}: ServiceCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const [panelPos, setPanelPos] = useState({ top: 0, left: 0 })

  const handleToggle = () => {
    if (!isExpanded && cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect()
      setPanelPos({
        top: rect.bottom + 12,
        left: rect.left
      })
    }
    setIsExpanded(!isExpanded)
  }

  return (
    <>
      {/* Card */}
      <div
        ref={cardRef}
        className={`border-2 rounded-lg p-6 transition-all ${
          isSelected
            ? 'border-blue-600 bg-blue-50 shadow-lg'
            : 'border-gray-200 bg-white hover:border-blue-400 shadow'
        }`}
      >
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-bold text-gray-900">{name}</h3>
          <button
            onClick={handleToggle}
            className="ml-2 flex-shrink-0 text-gray-500 hover:text-gray-700 transition-colors"
            aria-label="View details"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="1" />
              <circle cx="19" cy="12" r="1" />
              <circle cx="5" cy="12" r="1" />
            </svg>
          </button>
        </div>
        
        <div className="mb-3">
          <div className="text-2xl font-bold text-blue-600">
            Rp {price.toLocaleString('id-ID')}
          </div>
          <div className="text-sm text-gray-600">Durasi: {duration}</div>
        </div>

        <p className="text-sm text-gray-700 mb-4">{description}</p>

        <div className="mb-4">
          <ul className="space-y-2">
            {features.map((feature, idx) => (
              <li key={idx} className="text-sm text-gray-700 flex items-start">
                <span className="text-blue-600 mr-2">✓</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          onClick={() => onBookClick(id)}
          className={`w-full py-2 px-4 rounded font-semibold transition-colors ${
            isSelected
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-100 text-gray-900 hover:bg-blue-600 hover:text-white'
          }`}
        >
          {isSelected ? '✓ Terpilih' : 'Pilih Paket'}
        </button>
      </div>

      {/* Click outside handler */}
      {isExpanded && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsExpanded(false)}
          aria-hidden="true"
        />
      )}

      {/* Floating Detail Panel - Fixed positioning */}
      {isExpanded && (
        <div
          className="fixed z-50 w-72 opacity-0 animate-in fade-in slide-in-from-top-2 duration-300"
          style={{
            top: `${panelPos.top}px`,
            left: `${panelPos.left}px`,
            opacity: 1,
            transform: 'translateY(0)',
            transition: 'opacity 300ms ease-out, transform 300ms ease-out'
          }}
        >
          <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-xl">
            <h4 className="text-sm font-semibold text-gray-900 mb-3">Informasi Layanan</h4>
            
            <p className="text-sm text-gray-600 mb-4 leading-relaxed">
              Layanan premium dengan kualitas terbaik, dikerjakan oleh teknisi berpengalaman menggunakan produk berkualitas tinggi.
            </p>

            <div className="bg-gray-50 rounded-md p-3 border border-gray-100">
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium text-gray-600 uppercase tracking-wide">Harga Paket</span>
                <span className="text-base font-bold text-gray-900">Rp {price.toLocaleString('id-ID')}</span>
              </div>
            </div>
          </div>

          {/* Arrow pointer */}
          <div
            className="absolute w-2 h-2 bg-white border-l border-t border-gray-200"
            style={{
              left: '16px',
              top: '-8px',
              transform: 'rotate(45deg)',
              boxShadow: '-1px -1px 0px rgba(0,0,0,0.1)'
            }}
          />
        </div>
      )}
    </>
  )
}
