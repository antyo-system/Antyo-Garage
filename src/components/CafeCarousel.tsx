import React, { useRef, useEffect, useState } from 'react'
import { gsap } from 'gsap'
import { Draggable } from 'gsap/all'

gsap.registerPlugin(Draggable)

// images
const matchaImg = new URL('../assets/matcha.png', import.meta.url).href
const mieayamImg = new URL('../assets/mieayam.png', import.meta.url).href
const kopsuarenImg = new URL('../assets/kopsuaren.png', import.meta.url).href

// data
const cafeCards = [
  {
    img: matchaImg,
    badge: 'Matcha Latte',
    title: 'Matcha Latte',
    desc: 'Matcha Jepang premium, creamy & segar.',
    price: 'Rp 22.000',
  },
  {
    img: mieayamImg,
    badge: 'Mie Ayam',
    title: 'Mie Ayam',
    desc: 'Mie ayam homemade, topping melimpah.',
    price: 'Rp 18.000',
  },
  {
    img: kopsuarenImg,
    badge: 'Kopi Gula Aren',
    title: 'Kopi Gula Aren',
    desc: 'Kopi robusta, gula aren asli, creamy.',
    price: 'Rp 16.000',
  },
  {
    img: matchaImg,
    badge: 'Menu Dummy 1',
    title: 'Menu Dummy 1',
    desc: 'Deskripsi menu dummy 1.',
    price: 'Rp 20.000',
  },
  {
    img: mieayamImg,
    badge: 'Menu Dummy 2',
    title: 'Menu Dummy 2',
    desc: 'Deskripsi menu dummy 2.',
    price: 'Rp 21.000',
  },
]

// wrap loop index
function wrap(index: number, total: number) {
  return ((index % total) + total) % total
}

type CardTransform = {
  x: number
  scale: number
  rotate: number
  zIndex: number
  opacity: number
  shadow: string
  isCenter: boolean
}

const CARD_WIDTH = 260
const SPACING = 300 // jarak antar card

const CafeCarousel: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0)

  const containerRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const dragRef = useRef<any>(null)

  const total = cafeCards.length

  // transform logic with true loop
  const getTransform = (index: number): CardTransform => {
    let offset = index - activeIndex

    // wrap offset for infinite loop
    if (offset > total / 2) offset -= total
    if (offset < -total / 2) offset += total

    if (offset === 0) {
      return {
        x: 0,
        scale: 1.15,
        rotate: 0,
        zIndex: 10,
        opacity: 1,
        shadow: '0 30px 70px rgba(0,0,0,0.25)',
        isCenter: true,
      }
    }

    if (offset === -1) {
      return {
        x: -SPACING,
        scale: 0.95,
        rotate: -8,
        zIndex: 5,
        opacity: 1,
        shadow: '0 15px 35px rgba(0,0,0,0.12)',
        isCenter: false,
      }
    }

    if (offset === 1) {
      return {
        x: SPACING,
        scale: 0.95,
        rotate: 8,
        zIndex: 5,
        opacity: 1,
        shadow: '0 15px 35px rgba(0,0,0,0.12)',
        isCenter: false,
      }
    }

    // cards further away
    return {
      x: offset * SPACING,
      scale: 0.85,
      rotate: offset < 0 ? -10 : 10,
      zIndex: 1,
      opacity: 0.6,
      shadow: 'none',
      isCenter: false,
    }
  }

  // animate cards
  useEffect(() => {
    cardRefs.current.forEach((card, index) => {
      if (!card) return

      const t = getTransform(index)

      gsap.to(card, {
        x: t.x,
        scale: t.scale,
        rotate: t.rotate,
        opacity: t.opacity,
        zIndex: t.zIndex,
        boxShadow: t.shadow,
        duration: 0.45,
        ease: 'power3.out',
      })
    })
  }, [activeIndex])

  // draggable
  useEffect(() => {
    if (!containerRef.current) return

    if (dragRef.current) dragRef.current.kill()

    dragRef.current = Draggable.create(containerRef.current, {
      type: 'x',
      inertia: true,

      onDragEnd: function () {
        const dx = this.endX - this.startX

        if (Math.abs(dx) > 50) {
          if (dx < 0) {
            setActiveIndex((prev) => wrap(prev + 1, total))
          } else {
            setActiveIndex((prev) => wrap(prev - 1, total))
          }
        }

        gsap.to(containerRef.current, {
          x: 0,
          duration: 0.4,
        })
      },
    })[0]

    return () => dragRef.current?.kill()
  }, [])

  return (
    <div className="relative w-full h-[420px] max-w-5xl mx-auto mt-10">
      <div className="w-full flex justify-center">
        <div
          ref={containerRef}
          className="relative h-[420px] w-full max-w-5xl"
        >
          {cafeCards.map((card, index) => {
            const transform = getTransform(index)

            return (
              <div
                key={index}
                ref={(el) => (cardRefs.current[index] = el)}
                className="absolute top-0 bg-white rounded-2xl overflow-hidden"
                style={{
                  left: '50%',
                  width: CARD_WIDTH,
                  transform: 'translateX(-50%)',
                  cursor: 'grab',
                }}
              >
                <div className="aspect-square overflow-hidden relative">
                  <img
                    src={card.img}
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-[11px] font-semibold px-3 py-1.5 rounded-full shadow-sm border border-black/5"
                  >
                    {card.badge}
                  </div>
                </div>

                <div className="p-5 pt-4 space-y-1">
                  <h3
                    className={
                      transform.isCenter
                        ? "text-blue-600 font-semibold text-[18px]"
                        : "text-gray-800 font-semibold text-[17px]"
                    }
                  >
                    {card.title}
                  </h3>

                  <p className="text-sm text-gray-500 leading-snug">
                    {card.desc}
                  </p>

                  <div
                    className={
                      transform.isCenter
                        ? "text-blue-600 font-bold text-[16px] pt-1"
                        : "text-gray-900 font-bold text-[15px] pt-1"
                    }
                  >
                    {card.price}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default CafeCarousel
