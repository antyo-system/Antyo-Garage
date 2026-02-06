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

// wrap index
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

const CafeCarousel: React.FC = () => {

  const [activeIndex, setActiveIndex] = useState(0)

  const [cardWidth, setCardWidth] = useState(260)
  const [spacing, setSpacing] = useState(300)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const dragInstance = useRef<Draggable | null>(null)
  const floatingTween = useRef<gsap.core.Tween | null>(null)

  const total = cafeCards.length

  // RESPONSIVE SIZE ENGINE
  useEffect(() => {

    const updateSizes = () => {

      const vw = window.innerWidth

      if (vw < 480) {
        setCardWidth(170)
        setSpacing(190)
      }
      else if (vw < 640) {
        setCardWidth(190)
        setSpacing(210)
      }
      else if (vw < 768) {
        setCardWidth(210)
        setSpacing(240)
      }
      else if (vw < 1024) {
        setCardWidth(240)
        setSpacing(280)
      }
      else if (vw < 1440) {
        setCardWidth(260)
        setSpacing(320)
      }
      else {
        setCardWidth(280)
        setSpacing(360)
      }

    }

    updateSizes()

    window.addEventListener('resize', updateSizes)

    return () => {
      window.removeEventListener('resize', updateSizes)
    }

  }, [])

  // TRANSFORM ENGINE
  const getTransform = (index: number): CardTransform => {

    let offset = index - activeIndex

    if (offset > total / 2) offset -= total
    if (offset < -total / 2) offset += total

    if (offset === 0)
      return {
        x: 0,
        scale: 1.15,
        rotate: 0,
        zIndex: 10,
        opacity: 1,
        shadow: '0 30px 70px rgba(0,0,0,0.25)',
        isCenter: true,
      }

    if (offset === -1)
      return {
        x: -spacing,
        scale: 0.95,
        rotate: -8,
        zIndex: 5,
        opacity: 1,
        shadow: '0 15px 35px rgba(0,0,0,0.12)',
        isCenter: false,
      }

    if (offset === 1)
      return {
        x: spacing,
        scale: 0.95,
        rotate: 8,
        zIndex: 5,
        opacity: 1,
        shadow: '0 15px 35px rgba(0,0,0,0.12)',
        isCenter: false,
      }

    return {
      x: offset * spacing,
      scale: 0.85,
      rotate: offset < 0 ? -10 : 10,
      zIndex: 1,
      opacity: 0.5,
      shadow: 'none',
      isCenter: false,
    }

  }

  // ANIMATION ENGINE
  useEffect(() => {

    // kill previous floating safely
    if (floatingTween.current) {
      floatingTween.current.kill()
      floatingTween.current = null
    }

    cardRefs.current.forEach((card, index) => {

      if (!card) return

      gsap.killTweensOf(card)

      gsap.set(card, { y: 0 })

      const t = getTransform(index)

      let blur = '0px'

      if (Math.abs(t.x) === spacing) blur = '0.5px'
      else if (Math.abs(t.x) > spacing) blur = '1.5px'

      gsap.to(card, {
        x: t.x,
        scale: t.scale,
        rotate: t.rotate,
        opacity: t.opacity,
        zIndex: t.zIndex,
        boxShadow: t.shadow,
        filter: `blur(${blur})`,
        duration: 0.6,
        ease: 'expo.out',
        force3D: true,
      })

      if (t.isCenter) {

        floatingTween.current = gsap.to(card, {
          y: -8,
          duration: 3,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        })

      }

    })

    return () => {

      if (floatingTween.current) {
        floatingTween.current.kill()
        floatingTween.current = null
      }

    }

  }, [activeIndex, spacing])

  // DRAG ENGINE
  useEffect(() => {

    if (!containerRef.current) return

    if (dragInstance.current) {
      dragInstance.current.kill()
      dragInstance.current = null
    }

    const instance = Draggable.create(containerRef.current, {

      type: 'x',
      inertia: true,

      onPress() {
        cardRefs.current.forEach(card => {
          if (card) card.style.cursor = 'grabbing'
        })
      },

      onRelease() {
        cardRefs.current.forEach(card => {
          if (card) card.style.cursor = 'grab'
        })
      },

      onDragEnd() {

        const dx = this.endX - this.startX
        const offset = Math.round(dx / spacing)

        if (offset !== 0) {
          setActiveIndex(prev => wrap(prev - offset, total))
        }

        gsap.to(containerRef.current, {
          x: 0,
          duration: 0.5,
          ease: 'expo.out',
        })

      },

    })[0]

    dragInstance.current = instance

    return () => {

      if (dragInstance.current) {
        dragInstance.current.kill()
        dragInstance.current = null
      }

    }

  }, [spacing, total])

  // RENDER
  return (

    <div className="relative w-full h-[360px] sm:h-[420px] md:h-[480px] lg:h-[540px] max-w-7xl mx-auto mt-10 overflow-visible">

      <div
        ref={containerRef}
        className="relative w-full h-full touch-none select-none"
      >

        {cafeCards.map((card, index) => {

          const t = getTransform(index)

          return (

            <div
              key={index}
              ref={(el) => (cardRefs.current[index] = el)}
              onClick={() => setActiveIndex(wrap(index, total))}
              className="absolute top-[40px] bg-white rounded-2xl overflow-hidden will-change-transform"
              style={{
                left: '50%',
                width: cardWidth,
                transform: 'translateX(-50%)',
                cursor: 'grab',
              }}
            >

              <div className="aspect-square relative overflow-hidden">

                <img
                  src={card.img}
                  className="w-full h-full object-cover"
                  draggable={false}
                />

                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-[11px] font-semibold px-3 py-1.5 rounded-full shadow-sm border border-black/5">
                  {card.badge}
                </div>

              </div>

              <div className="p-4">

                <h3 className={`font-semibold ${t.isCenter ? 'text-blue-600 text-[18px]' : 'text-gray-800 text-[16px]'}`}>
                  {card.title}
                </h3>

                <p className="text-sm text-gray-500">
                  {card.desc}
                </p>

                <div className={`font-bold ${t.isCenter ? 'text-blue-600 text-[16px]' : 'text-gray-900 text-[15px]'}`}>
                  {card.price}
                </div>

              </div>

            </div>

          )

        })}

      </div>

    </div>

  )

}

export default CafeCarousel
