import React from 'react'

interface MonthGenerationResult {
  success: boolean
  totalGenerated?: number
  results?: Array<{
    date: string
    service: string
    status: 'success' | 'error'
    slotsCreated?: number
    message?: string
  }>
  error?: string
}

interface GenerateMonthButtonProps {
  onGenerating: (state: boolean) => void
  onResult: (result: MonthGenerationResult) => void
  isGenerating: boolean
}

export default function GenerateMonthButton({ onGenerating, onResult, isGenerating }: GenerateMonthButtonProps) {
  const handleClick = async () => {
    onGenerating(true)
    try {
      // Dynamic import to avoid circular deps
      const { adminGenerateMonthTimeSlots } = await import('../../lib/api/timeSlots')
      const result = await adminGenerateMonthTimeSlots()
      onResult(result)
    } catch (error) {
      onResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    } finally {
      onGenerating(false)
    }
  }

  return (
    <div className="bg-blue-50 border-2 border-blue-200 rounded-lg shadow p-6">
      <h3 className="text-lg font-bold text-blue-900 mb-2">🚀 Generate Bulan Penuh</h3>
      <p className="text-sm text-blue-700 mb-4">Buat semua time slot untuk semua layanan untuk seluruh bulan berjalan secara otomatis.</p>
      <button
        onClick={handleClick}
        disabled={isGenerating}
        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
      >
        {isGenerating ? 'Sedang generate...' : '📅 Generate 1 Bulan Penuh'}
      </button>
    </div>
  )
}
