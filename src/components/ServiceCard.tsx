import React from 'react'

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
  return (
    <div
      className={`border-2 rounded-lg p-6 transition-all ${
        isSelected
          ? 'border-blue-600 bg-blue-50 shadow-lg'
          : 'border-gray-200 bg-white hover:border-blue-400 shadow'
      }`}
    >
      <h3 className="text-lg font-bold text-gray-900 mb-2">{name}</h3>
      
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
  )
}
