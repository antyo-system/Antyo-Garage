import React, { useState } from 'react'

interface BeforeAfterItem {
  id: string
  title: string
  service: string
  beforeImage: string
  afterImage: string
  description: string
}

export default function BeforeAfterSlider({
  before,
  after,
  title,
  className,
  start = 50,
  hideLabels = false,
}: {
  before: string
  after: string
  title?: string
  className?: string
  start?: number
  hideLabels?: boolean
}) {
  const [sliderPosition, setSliderPosition] = useState(start)

  React.useEffect(() => {
    setSliderPosition(typeof start === 'number' ? Math.max(0, Math.min(100, start)) : 50)
  }, [start])

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const container = e.currentTarget
    const rect = container.getBoundingClientRect()
    const newPosition = ((e.clientX - rect.left) / rect.width) * 100
    setSliderPosition(Math.max(0, Math.min(100, newPosition)))
  }

  function handleTouchMove(e: React.TouchEvent<HTMLDivElement>) {
    const container = e.currentTarget
    const rect = container.getBoundingClientRect()
    const newPosition = ((e.touches[0].clientX - rect.left) / rect.width) * 100
    setSliderPosition(Math.max(0, Math.min(100, newPosition)))
  }

  const isUrl = (s: string) => /^https?:\/\//.test(s) || s.startsWith('/') || s.startsWith('.')

  return (
    <div
      className={`relative w-full ${className ?? 'h-96'} bg-gray-200 rounded-lg overflow-hidden cursor-col-resize group`}
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
      title={title}
    >
      {/* After Image (Background) */}
      <div className="absolute inset-0">
        {isUrl(after) ? (
          <>
            <img src={after} alt={`${title ?? ''} - after`} className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm font-semibold lowercase">
              after
            </div>
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-2">📸</div>
              <div className="text-gray-600">{after}</div>
            </div>
          </div>
        )}
      </div>

      {/* Before Image (Overlay) */}
      <div className="absolute inset-0">
        {isUrl(before) ? (
          // Keep the before image full-size but clip it to the slider position so the image itself doesn't resize
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}>
            <img
              src={before}
              alt={`${title ?? ''} - before`}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm font-semibold lowercase">
              before
            </div>
          </div>
        ) : (
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}>
            <div className="w-full h-full bg-gradient-to-br from-gray-400 to-gray-500 flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-2">📸</div>
                <div className="text-gray-600">{before}</div>
              </div>
            </div>
            <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm font-semibold lowercase">
              before
            </div>
          </div>
        )}
      </div>

      {/* Slider Handle */}
      <div
        className="absolute top-0 h-full w-1 bg-white shadow-lg transition-none"
        style={{ left: `${sliderPosition}%` }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-full p-2 shadow-lg">
          <div className="flex gap-1">
            <span className="text-gray-600">◀</span>
            <span className="text-gray-600">▶</span>
          </div>
        </div>
      </div>

      {/* Labels */}
      {!hideLabels && (
        <>
          <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm font-semibold">
            SEBELUM
          </div>
          <div className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded text-sm font-semibold">
            SESUDAH
          </div>
        </>
      )}
    </div>
  )
}
