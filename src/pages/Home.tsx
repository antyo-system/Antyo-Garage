import React, { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import BeforeAfterSlider from '../components/BeforeAfterSlider'

const mkotor = new URL('../assets/mkotor.png', import.meta.url).href
const mbersih = new URL('../assets/mbersih.png', import.meta.url).href
const carwashFoggingImg = new URL('../assets/services/carwash and fogging.jpg', import.meta.url).href
const nanoBurnImg = new URL('../assets/services/nano burn.jpeg', import.meta.url).href
const serviceAcImg = new URL('../assets/services/service ac mobil.jfif', import.meta.url).href
const matchaImg = new URL('../assets/matcha.png', import.meta.url).href
const mieayamImg = new URL('../assets/mieayam.png', import.meta.url).href
const kopsuarenImg = new URL('../assets/kopsuaren.png', import.meta.url).href
const productVideo = new URL('../assets/product.mp4', import.meta.url).href
const personImg = "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=900&q=80"

import CafeCarousel from '../components/CafeCarousel';
import cafeBg from '../assets/backgrounds/cafe-bg.png';
// 🎨 Color Palette — upgraded to elegant/premium
const colors = {
  base: '#F8F7F5',           // very light warm base
  text: '#0B1220',           // deep, crisp primary text
  textMuted: 'rgba(11,18,32,0.78)', // softened body text
  textLight: 'rgba(11,18,32,0.56)', // secondary text
  accent: '#0B2545',         // deep navy (primary brand color)
  accentHover: '#071834',    // darker navy on hover
  accentLight: 'rgba(11,37,69,0.06)', // subtle navy tint background
  accentGold: '#D4AF37',     // premium gold accent for highlights
}

const Home = () => {
  const [servicesPaused, setServicesPaused] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [startX, setStartX] = useState(0)
  const [scrollLeft, setScrollLeft] = useState(0)
  const [touchStartX, setTouchStartX] = useState(0)
  const [isVideoPlaying, setIsVideoPlaying] = useState(false)
  const pageRef = useRef<HTMLDivElement | null>(null)
  const sliderRef = useRef<HTMLDivElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const autoSlideTimeoutRef = useRef<number | null>(null)
  const servicesPausedRef = useRef(false)
  const isMobileRef = useRef(false)
  const [isMobile, setIsMobile] = useState(false)
  const navigate = useNavigate()

  // Detect mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768 // md breakpoint
      setIsMobile(mobile)
      isMobileRef.current = mobile
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const services = [
    { name: 'Carwash + Fogging', slug: 'carwash-fogging', img: carwashFoggingImg, short: 'Cuci mobil lengkap + fogging disinfektan.' },
    { name: 'Servis AC Mobil', slug: 'service-ac-mobil', img: serviceAcImg, short: 'Pembersihan & pengecekan AC optimal.' },
    { name: 'Nano Burn', slug: 'nano-burn', img: nanoBurnImg, short: 'Nano coating untuk kilau maksimal.' },
    { name: 'Paket Add-On', slug: 'paket-addon', img: carwashFoggingImg, short: 'Layanan tambahan premium.' },
    { name: 'Paket Ekonomis', slug: 'paket-ekonomis', img: serviceAcImg, short: 'Paket lengkap harga terjangkau.' },
    { name: 'Paket Premium', slug: 'paket-premium', img: nanoBurnImg, short: 'Paket lengkap finishing terbaik.' },
    { name: 'Poles Jamur Kaca', slug: 'poles-kaca', img: carwashFoggingImg, short: 'Poles kaca anti jamur maksimal.' },
  ]

  useEffect(() => {
    servicesPausedRef.current = servicesPaused
  }, [servicesPaused])

  const scheduleServicesAutoSlide = () => {
    if (servicesPausedRef.current) return
    if (!sliderRef.current) return

    if (autoSlideTimeoutRef.current !== null) {
      window.clearTimeout(autoSlideTimeoutRef.current)
      autoSlideTimeoutRef.current = null
    }

    autoSlideTimeoutRef.current = window.setTimeout(() => {
      if (!sliderRef.current) return

      // Determine card width dynamically (card + gap). The DOM layout uses a
      // flex container with individual wrappers, and Tailwind `gap-5` (~20px).
      const firstWrapper = sliderRef.current.querySelector('.flex > div') as HTMLElement | null
      const gap = 20 // px (matches Tailwind `gap-5`)
      const baseCardWidth = firstWrapper ? firstWrapper.clientWidth : (isMobileRef.current ? 288 : 320)
      const cardWidth = baseCardWidth + gap

      // Scroll by the number of fully visible cards to move a "page" at a time.
      const visibleCount = Math.max(1, Math.floor(sliderRef.current.clientWidth / cardWidth))
      const scrollAmount = cardWidth * visibleCount
      const maxScroll = sliderRef.current.scrollWidth - sliderRef.current.clientWidth
      const currentScroll = sliderRef.current.scrollLeft
      const nextScroll = currentScroll + scrollAmount

      if (nextScroll >= maxScroll) {
        sliderRef.current.scrollTo({ left: 0, behavior: 'smooth' })
      } else {
        sliderRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' })
      }

      // schedule next step only if still not paused
      if (!servicesPausedRef.current) {
        scheduleServicesAutoSlide()
      } else if (autoSlideTimeoutRef.current !== null) {
        window.clearTimeout(autoSlideTimeoutRef.current)
        autoSlideTimeoutRef.current = null
      }
    }, 4000) // 4s auto-advance
  }

  useEffect(() => {
    if (!servicesPaused) {
      scheduleServicesAutoSlide()
    } else if (autoSlideTimeoutRef.current !== null) {
      window.clearTimeout(autoSlideTimeoutRef.current)
      autoSlideTimeoutRef.current = null
    }

    return () => {
      if (autoSlideTimeoutRef.current !== null) {
        window.clearTimeout(autoSlideTimeoutRef.current)
        autoSlideTimeoutRef.current = null
      }
    }
  }, [servicesPaused])

  // Handle drag functionality for services slider
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    setStartX(e.pageX - sliderRef.current!.offsetLeft)
    setScrollLeft(sliderRef.current!.scrollLeft)
    setServicesPaused(true)
  }

  const handleMouseLeave = () => {
    setIsDragging(false)
    setServicesPaused(false)
  }

  const handleMouseUp = () => {
    setIsDragging(false)
    setServicesPaused(false)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    const x = e.pageX - sliderRef.current!.offsetLeft
    const walk = (x - startX) * 0.4
    sliderRef.current!.scrollLeft = scrollLeft - walk
  }

  // Touch events for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true)
    setTouchStartX(e.touches[0].clientX)
    setScrollLeft(sliderRef.current!.scrollLeft)
    setServicesPaused(true)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return
    const touchX = e.touches[0].clientX
    const walk = (touchX - touchStartX) * 0.4
    sliderRef.current!.scrollLeft = scrollLeft - walk
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
    setServicesPaused(false)
  }

  // Handle video play/pause
  const handleVideoClick = () => {
    if (!videoRef.current) return
    
    if (isVideoPlaying) {
      videoRef.current.pause()
      setIsVideoPlaying(false)
    } else {
      videoRef.current.play()
      setIsVideoPlaying(true)
    }
  }

  // Handle video ended - stay on last frame
  const handleVideoEnded = () => {
    setIsVideoPlaying(false)
  }

  useEffect(() => {
    // Advanced GSAP animations & ScrollTrigger (scoped to this page)
    gsap.registerPlugin(ScrollTrigger)
      const cleanupFns: Array<() => void> = []
      const ctx = gsap.context(() => {
      // Hero timeline (staggered and stronger easing)
      const heroTl = gsap.timeline()
      heroTl.from('.gsap-hero-title', { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out' })
      heroTl.from('.gsap-cta', { y: 18, opacity: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' }, '-=0.6')

      // subtle infinite pulse for primary CTAs (non-intrusive)
      gsap.to('.gsap-cta', { scale: 1.03, duration: 1.6, repeat: -1, yoyo: true, ease: 'sine.inOut', repeatDelay: 4 })

      // Section reveal with slight parallax and scale
      gsap.utils.toArray('.gsap-section').forEach((el: any, i: number) => {
        gsap.fromTo(
          el,
          { y: 60, opacity: 0, scale: 0.99 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 85%',
              toggleActions: 'play none none reverse',
            },
            delay: i * 0.06,
          }
        )
      })

      // Service cards pop with 3D effect
      // Service cards entrance animation (polished, non-intrusive)
      const serviceEntranceTl = gsap.timeline()
      // entrance without rotations/translates to keep rendering crisp
      serviceEntranceTl.from('.service-card', {
        scale: 0.99,
        opacity: 0,
        duration: 0.7,
        stagger: 0.06,
        transformOrigin: 'center center',
        ease: 'power2.out'
      })


      // Emphasis system: cards near the center of the slider get scaled/brightened.
      // Uses requestAnimationFrame batching to avoid heavy continuous loops.
      const sliderEl = sliderRef.current
      if (sliderEl) {
        const cards = Array.from(sliderEl.querySelectorAll('.service-card')) as HTMLElement[]
        const last = new WeakMap<HTMLElement, { s: number; o: number }>()
        let rafRequested = false

        const applyVisuals = () => {
          const sliderRect = sliderEl.getBoundingClientRect()
          const centerX = sliderRect.left + sliderRect.width / 2

          cards.forEach((card) => {
            const rect = card.getBoundingClientRect()
            const cardCenter = rect.left + rect.width / 2
            const dist = Math.abs(cardCenter - centerX)

            // Normalize distance: 0 => center, 1 => edge (or beyond)
            const norm = Math.min(1, dist / (sliderRect.width / 2))

            // Map normalized distance to desired scale & opacity ranges
            const scale = 1.04 - (0.08 * norm) // 1.04 -> 0.96
            const opacity = 1 - (0.3 * norm) // 1 -> 0.7

              const prev = last.get(card)
              const changed = !prev || Math.abs(prev.s - scale) > 0.001 || Math.abs(prev.o - opacity) > 0.005
              if (changed) {
                last.set(card, { s: scale, o: opacity })
                // subtle rotateY and lift for depth
                // Avoid scaling (prevents blurry rendering) — animate opacity only
                gsap.to(card, { opacity, duration: 0.32, ease: 'power2.out' })
                // elevate centered cards visually via outline and zIndex (no blur)
                const z = Math.round((1 - norm) * 100)
                card.style.zIndex = String(z)
                if (norm < 0.12) {
                  card.style.outline = '2px solid rgba(46,64,87,0.08)'
                  card.style.outlineOffset = '2px'
                } else {
                  card.style.outline = 'none'
                  card.style.outlineOffset = '0px'
                }
              }
          })
        }

        const onScrollOrResize = () => {
          if (rafRequested) return
          rafRequested = true
          requestAnimationFrame(() => {
            applyVisuals()
            rafRequested = false
          })
        }

        // Initial apply + small one-time center pulse after entrance
        applyVisuals()
        // after entrance timeline completes, pulse the most centered card once
        serviceEntranceTl.call(() => {
          // find most centered card
          let best: HTMLElement | null = null
          let bestDist = Infinity
          const sliderRect = sliderEl.getBoundingClientRect()
          const centerX = sliderRect.left + sliderRect.width / 2
          cards.forEach((card) => {
            const rect = card.getBoundingClientRect()
            const cardCenter = rect.left + rect.width / 2
            const dist = Math.abs(cardCenter - centerX)
            if (dist < bestDist) { bestDist = dist; best = card }
          })
          if (best) {
            gsap.to(best, { scale: 1.045, duration: 0.45, yoyo: true, repeat: 1, ease: 'power2.inOut' })
          }
        })

        sliderEl.addEventListener('scroll', onScrollOrResize, { passive: true })
        window.addEventListener('resize', onScrollOrResize)

        // Desktop hover polish - subtle raise and shadow (does not apply on mobile)
        const isMobile = isMobileRef.current
        if (!isMobile) {
          cards.forEach((card) => {
            const enter = () => {
              // avoid scale on hover to keep image crisp; slightly raise opacity instead
              gsap.to(card, { opacity: 1, duration: 0.18, ease: 'power2.out' })
            }
            const leave = () => {
              // restore by re-running visuals (will animate back)
              onScrollOrResize()
            }
            card.addEventListener('mouseenter', enter)
            card.addEventListener('mouseleave', leave)
            card.addEventListener('focus', enter)
            card.addEventListener('blur', leave)

            // push removal of these listeners into cleanupFns
            cleanupFns.push(() => {
              card.removeEventListener('mouseenter', enter)
              card.removeEventListener('mouseleave', leave)
              card.removeEventListener('focus', enter)
              card.removeEventListener('blur', leave)
            })
          })
        }

        // Cleanup handlers when context unmounts
        cleanupFns.push(() => {
          sliderEl.removeEventListener('scroll', onScrollOrResize)
          window.removeEventListener('resize', onScrollOrResize)
        })
      }
    }, pageRef)
      return () => {
        cleanupFns.forEach((fn) => fn())
        ctx.revert()
      }
  }, [])

  return (
    <div ref={pageRef} style={{ backgroundColor: colors.base, color: colors.textMuted }}>
      {/* HERO */}
      <section className="relative">
        <div className="relative w-full">
          <BeforeAfterSlider
            before={mkotor}
            after={mbersih}
            title="Hero Before/After"
            className="w-full aspect-[16/9] md:aspect-[21/9] rounded-none"
            start={50}
            hideLabels={true}
          />
        </div>
      </section>

      {/* BENTO CARDS - Customer & Rating Section */}
      <section className="relative -mt-16 md:-mt-24 z-10 px-4 md:px-6 lg:px-8 pb-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            {/* Card 1: Booking Info */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-lg">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: colors.accentLight }}>
                <span className="text-2xl">📅</span>
              </div>
              <h3 className="text-xl md:text-2xl font-bold leading-tight mb-3" style={{ color: colors.text }}>
                Booking Online<br />
                Mudah & Cepat
              </h3>
              <p className="text-sm mb-5" style={{ color: colors.textMuted }}>
                Pesan layanan cuci mobil & detailing tanpa antri. Pilih waktu sesuai jadwalmu!
              </p>
              <a 
                href="/booking" 
                className="inline-flex items-center gap-2 text-sm font-medium text-white px-4 py-2 rounded-full transition-all duration-200 group"
                style={{ backgroundColor: colors.accent }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.accentHover}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.accent}
              >
                Booking Sekarang
                <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
              </a>
            </div>

            {/* Card 2: Jam Operasional */}
            <div className="rounded-3xl p-6 md:p-8 shadow-lg" style={{ backgroundColor: colors.accent }}>
              <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center mb-4">
                <span className="text-2xl">🕐</span>
              </div>
              <h3 className="text-xl md:text-2xl font-bold leading-tight mb-3 text-white">
                Jam Operasional
              </h3>
              <div className="space-y-2 mb-5">
                <div className="flex justify-between text-sm text-white/90">
                  <span>Senin - Sabtu</span>
                  <span className="font-medium">08:00 - 21:00</span>
                </div>
                <div className="flex justify-between text-sm text-white/90">
                  <span>Minggu</span>
                  <span className="font-medium">09:00 - 18:00</span>
                </div>
              </div>
              <a 
                href="https://maps.app.goo.gl/fHQZr1Bcy1BEPEMV7" 
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-full transition-all duration-200 group bg-white hover:bg-gray-100"
                style={{ color: colors.accent }}
              >
                <span>📍</span> Lihat Lokasi
                <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
              </a>
            </div>

            {/* Card 3: Rating & Stats */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-lg flex flex-col justify-between">
              <p className="text-sm md:text-base mb-6" style={{ color: colors.textMuted }}>
                Tim profesional kami menyediakan layanan Car Detailing, Interior Deep Cleaning yang menyeluruh
              </p>
              
              <div className="flex items-end justify-between">
                {/* Rating */}
                <div>
                  <div className="text-5xl md:text-6xl font-bold" style={{ color: colors.accent }}>4.9</div>
                </div>
                
                {/* Happy Guests & Reviews */}
                <div className="text-right">
                  <p className="text-xs md:text-sm font-medium" style={{ color: colors.textLight }}>1.2k+ pelanggan puas</p>
                  <div className="flex items-center justify-end gap-1 mt-2">
                    {/* Avatar stack */}
                    <div className="flex -space-x-2">
                      <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=40&h=40&q=60" className="w-7 h-7 rounded-full border-2 border-white object-cover" alt="" />
                      <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=40&h=40&q=60" className="w-7 h-7 rounded-full border-2 border-white object-cover" alt="" />
                      <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=40&h=40&q=60" className="w-7 h-7 rounded-full border-2 border-white object-cover" alt="" />
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 mt-2 justify-end">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="text-yellow-400 text-sm">★</span>
                    ))}
                  </div>
                  <p className="text-xs mt-1" style={{ color: colors.textLight }}>500+ reviews</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES CARD */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-10">
            <span className="inline-block px-3 py-1 rounded-full mb-4 text-xs font-semibold tracking-wide" style={{ backgroundColor: colors.accentLight, color: colors.accent }}>LAYANAN KAMI</span>
            <h2 className="text-3xl md:text-4xl font-bold mb-3" style={{ color: colors.text }}>
              Perawatan Mobil Profesional
            </h2>
            <p style={{ color: colors.textLight }} className="max-w-lg mx-auto">
              Bersih. Rapi. Terawat.
            </p>
          </div>

          <div className="relative group">
            {/* Slider Container */}
            <div
              ref={sliderRef}
              className="overflow-x-auto scrollbar-hide cursor-grab active:cursor-grabbing"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              onMouseDown={handleMouseDown}
              onMouseLeave={handleMouseLeave}
              onMouseUp={handleMouseUp}
              onMouseMove={handleMouseMove}
              onMouseEnter={() => setServicesPaused(true)}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <div className="flex gap-5 w-max pb-2">
                {services.map((s) => (
                  <div key={s.slug} className="flex-shrink-0 relative">
                    {/* CARD - Clean & consistent */}
                    <div className="service-card w-72 md:w-80 aspect-[4/3] relative rounded-xl overflow-hidden shadow-md group/card select-none" style={{ willChange: 'transform', transformStyle: 'preserve-3d', backfaceVisibility: 'hidden', transform: 'translateZ(0)' }}>
                      {/* Image */}
                      <img
                        src={s.img}
                        alt={s.name}
                        draggable="false"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover/card:scale-105"
                        style={{ willChange: 'transform', transform: 'translateZ(0)' }}
                      />

                      {/* Gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                      {/* Book Now button */}
                      <button
                        onClick={() => navigate(`/booking`, { state: { service: s } })}
                        className="absolute top-3 right-3 px-3 py-1.5 rounded-full text-xs font-medium transition-all z-10 hover:scale-105"
                        style={{ backgroundColor: colors.base, color: colors.accent }}
                      >
                        Book
                      </button>

                      {/* Content bottom */}
                      <div className="absolute bottom-0 left-0 right-0 p-4 z-10">
                        <h3 className="text-white font-semibold text-base mb-1">{s.name}</h3>
                        <p className="text-white/75 text-xs line-clamp-1">{s.short}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation Arrows */}
            <button
              onClick={() => {
                if (sliderRef.current) {
                  const cardWidth = isMobile ? 288 + 20 : 320 + 20
                  sliderRef.current.scrollBy({ left: -cardWidth * 2, behavior: 'smooth' })
                }
              }}
              className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 w-10 h-10 bg-white shadow-md rounded-full items-center justify-center hover:bg-gray-50 transition-all duration-300 opacity-0 group-hover:opacity-100"
              aria-label="Previous"
            >
              <svg className="w-5 h-5" style={{ color: colors.accent }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <button
              onClick={() => {
                if (sliderRef.current) {
                  const cardWidth = isMobile ? 288 + 20 : 320 + 20
                  sliderRef.current.scrollBy({ left: cardWidth * 2, behavior: 'smooth' })
                }
              }}
              className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 w-10 h-10 bg-white shadow-md rounded-full items-center justify-center hover:bg-gray-50 transition-all duration-300 opacity-0 group-hover:opacity-100"
              aria-label="Next"
            >
              <svg className="w-5 h-5" style={{ color: colors.accent }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* CTA below slider */}
          <div className="text-center mt-8">
            <a href="/services" className="inline-flex items-center gap-2 text-sm font-medium transition-colors" style={{ color: colors.accent }}>
              Lihat Semua Layanan
              <span>→</span>
            </a>
          </div>
        </div>
      </section>


{/* CAFE MENU */}
<section
  className="gsap-section relative w-full py-16 md:py-24"
  style={{
    backgroundColor: colors.base, // fallback mobile base color
  }}
>

  {/* DESKTOP BACKGROUND (FULL SECTION) */}
  <div
    className="hidden md:block absolute inset-0 w-full h-full"
    style={{
      backgroundImage: `url(${cafeBg})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      zIndex: 0,
    }}
  />

  {/* CONTENT WRAPPER */}
  <div className="relative z-10">

    {/* TEXT */}
    <div className="max-w-6xl mx-auto px-6 text-center">

      <span
        className="inline-block px-3 py-1 rounded-full mb-4 text-xs font-semibold tracking-wide"
        style={{
          backgroundColor: colors.accentLight,
          color: colors.accent,
        }}
      >
        CAFE MENU
      </span>

      <h2
        className="text-3xl md:text-4xl font-bold mb-3"
        style={{ color: colors.text }}
      >
        Teman Terbaik Saat Menunggu
      </h2>

      <p
        className="mt-3 text-base max-w-xl mx-auto"
        style={{ color: colors.textMuted }}
      >
        Kopi hangat, minuman segar, & makanan yang bikin waktu terasa lebih cepat.
      </p>

    </div>


    {/* MOBILE BACKGROUND BOX */}
    <div className="mt-12 mb-12 md:hidden">

      <div className="mx-auto overflow-hidden rounded-2xl max-w-[360px] sm:max-w-[420px]">

        <div
          className="relative w-full py-10"
          style={{
            backgroundImage: `url(${cafeBg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          <CafeCarousel />
        </div>

      </div>

    </div>


    {/* DESKTOP CAROUSEL */}
    <div className="hidden md:block mt-16 mb-16">
      <CafeCarousel />
    </div>


    {/* BUTTON */}
    <div className="text-center">

      <a
        href="/booking"
        className="inline-block text-white px-6 py-2.5 rounded-full font-medium transition-all duration-300 hover:opacity-90"
        style={{ backgroundColor: colors.accent }}
      >
        Lihat Menu Lengkap
      </a>

    </div>

  </div>

</section>




      {/* VIDEO PRODUCT CARD - SHAMPOO TOUCHLESS */}
      <section 
        className="py-12 md:py-16 gsap-section"
        style={{ backgroundColor: colors.accent }}
      >
        <div className="max-w-2xl mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-block px-3 py-1 rounded-full mb-3 text-xs font-semibold" style={{ backgroundColor: 'rgba(255,251,219,0.15)', color: 'rgba(255,251,219,0.8)' }}>PRODUK UNGGULAN</div>
            <h2 className="text-2xl md:text-3xl font-bold mb-3" style={{ color: colors.base }}>
              Bersih Maksimal, Tanpa Sentuhan
            </h2>
            <p className="text-sm md:text-base" style={{ color: 'rgba(255,251,219,0.7)' }}>
              Shampoo Touchless dengan pH Balance — busa aktif yang mengangkat kotoran membandel tanpa menyentuh permukaan cat.
            </p>
          </div>
          
          {/* Video Card */}
          <div 
            className="relative rounded-xl overflow-hidden shadow-xl cursor-pointer group"
            onClick={handleVideoClick}
            style={{ backgroundColor: colors.base }}
          >
            <video
              ref={videoRef}
              className="w-full h-auto block"
              src={productVideo}
              playsInline
              preload="metadata"
              onEnded={handleVideoEnded}
            />
            {/* Play button - bottom right corner */}
            {!isVideoPlaying && (
              <div className="absolute bottom-3 right-3">
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-all group-hover:scale-110 group-hover:shadow-lg"
                  style={{ backgroundColor: colors.accent }}
                >
                  <svg 
                    className="w-4 h-4 ml-0.5" 
                    fill="white" 
                    viewBox="0 0 24 24"
                  >
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                </div>
              </div>
            )}
            {/* Pause indicator when playing - bottom right */}
            {isVideoPlaying && (
              <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center bg-black/60 shadow-md"
                >
                  <svg 
                    className="w-4 h-4" 
                    fill="white" 
                    viewBox="0 0 24 24"
                  >
                    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                  </svg>
                </div>
              </div>
            )}
          </div>
          
          {/* Product highlights */}
          <div className="flex flex-wrap justify-center gap-4 mt-6">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium" style={{ backgroundColor: 'rgba(255,251,219,0.15)', color: colors.base }}>
              <span style={{ color: 'rgba(255,251,219,0.6)' }}>✓</span> pH Seimbang
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium" style={{ backgroundColor: 'rgba(255,251,219,0.15)', color: colors.base }}>
              <span style={{ color: 'rgba(255,251,219,0.6)' }}>✓</span> Aman untuk Coating
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium" style={{ backgroundColor: 'rgba(255,251,219,0.15)', color: colors.base }}>
              <span style={{ color: 'rgba(255,251,219,0.6)' }}>✓</span> Busa Aktif Premium
            </div>
          </div>
        </div>
      </section>

{/* KENAPA PILIH KAMI — PREMIUM FINAL */}
<section
  className="py-20 relative overflow-hidden"
  style={{
    background: "linear-gradient(180deg,#F8F6F1 0%,#F3EFE6 100%)"
  }}
>

  {/* GOLD LIGHT */}
  <div
    className="absolute right-[-120px] top-[-120px] w-[420px] h-[420px] rounded-full blur-3xl opacity-30"
    style={{
      background:
        "radial-gradient(circle, rgba(212,175,55,0.35) 0%, rgba(212,175,55,0.15) 40%, transparent 70%)"
    }}
  />


  <div className="max-w-7xl mx-auto px-6 relative z-10">

    <div className="grid md:grid-cols-2 gap-14 items-center">


      {/* LEFT */}
      <div>

        {/* BADGE */}
        <div
          className="inline-block px-5 py-2 rounded-full text-xs font-semibold mb-5 shadow-sm"
          style={{
            background:
              "linear-gradient(135deg,#F7E7B5 0%,#E2C878 100%)",
            color: "#6B4F1D"
          }}
        >
          KEUNGGULAN
        </div>


        <h2
          className="text-4xl md:text-5xl font-bold mb-4"
          style={{ color: colors.text }}
        >
          Kenapa Pilih Kami?
        </h2>


        <p
          className="mb-10 max-w-lg"
          style={{ color: colors.textLight }}
        >
          Layanan cepat, staf berpengalaman, dan hasil konsisten membuat pelanggan percaya pada kami.
        </p>



        {/* CARDS */}
        <div className="grid sm:grid-cols-3 gap-5">


          {/* CARD */}
          <div
            className="rounded-2xl p-6 hover:-translate-y-1 transition"
            style={{
              background: "white",
              border: "1px solid rgba(212,175,55,0.18)",
              boxShadow: "0 10px 25px rgba(0,0,0,0.06)"
            }}
          >

            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
              style={{
                background:
                  "linear-gradient(135deg,#F7E7B5,#E2C878)"
              }}
            />

            <h3 className="font-semibold mb-1">
              Cepat & Rapi
            </h3>

            <p className="text-xs text-gray-500">
              Layanan efisien tanpa mengurangi kualitas.
            </p>

          </div>



          {/* CARD */}
          <div
            className="rounded-2xl p-6 hover:-translate-y-1 transition"
            style={{
              background: "white",
              border: "1px solid rgba(212,175,55,0.18)",
              boxShadow: "0 10px 25px rgba(0,0,0,0.06)"
            }}
          >

            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
              style={{
                background:
                  "linear-gradient(135deg,#F7E7B5,#E2C878)"
              }}
            />

            <h3 className="font-semibold mb-1">
              Alat Profesional
            </h3>

            <p className="text-xs text-gray-500">
              Produk berkualitas premium.
            </p>

          </div>



          {/* CARD */}
          <div
            className="rounded-2xl p-6 hover:-translate-y-1 transition"
            style={{
              background: "white",
              border: "1px solid rgba(212,175,55,0.18)",
              boxShadow: "0 10px 25px rgba(0,0,0,0.06)"
            }}
          >

            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
              style={{
                background:
                  "linear-gradient(135deg,#F7E7B5,#E2C878)"
              }}
            />

            <h3 className="font-semibold mb-1">
              Garansi Kepuasan
            </h3>

            <p className="text-xs text-gray-500">
              Kami pastikan hasil terbaik.
            </p>

          </div>


        </div>

      </div>



      {/* RIGHT */}
      <div>

        <div
          className="rounded-3xl p-10"
          style={{
            background:
              "linear-gradient(135deg,#0B2545 0%,#133B6B 100%)",
            boxShadow: "0 25px 60px rgba(0,0,0,0.25)"
          }}
        >

          <div className="mb-8">
            <div
              className="text-5xl font-bold"
              style={{ color: colors.accentGold }}
            >
              12k+
            </div>
            <div className="text-white/80 text-sm">
              Pekerjaan Selesai
            </div>
          </div>


          <div className="mb-8">
            <div
              className="text-5xl font-bold"
              style={{ color: colors.accentGold }}
            >
              50+
            </div>
            <div className="text-white/80 text-sm">
              Staf Profesional
            </div>
          </div>


          <div>
            <div
              className="text-5xl font-bold"
              style={{ color: colors.accentGold }}
            >
              10k+
            </div>
            <div className="text-white/80 text-sm">
              Pelanggan Puas
            </div>
          </div>


        </div>

      </div>


    </div>

  </div>

</section>



      {/* CARA BOOKING */}
      <section className="py-16 gsap-section">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-10">
            <span className="inline-block px-3 py-1 rounded-full mb-4 text-xs font-semibold tracking-wide" style={{ backgroundColor: colors.accentLight, color: colors.accent }}>CARA BOOKING</span>
            <h2 className="text-3xl font-bold" style={{ color: colors.text }}>3 Langkah Mudah</h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {step: '1', title: 'Pilih Layanan', desc: 'Pilih layanan yang Anda butuhkan'},
              {step: '2', title: 'Pilih Jadwal', desc: 'Tentukan tanggal & jam booking'},
              {step: '3', title: 'Selesai', desc: 'Datang sesuai jadwal'},
            ].map((s) => (
              <div key={s.step} className="bg-white p-5 rounded-xl shadow-sm text-center">
                <div className="w-10 h-10 rounded-full text-white mx-auto flex items-center justify-center font-bold text-sm" style={{ backgroundColor: colors.accent }}>{s.step}</div>
                <h3 className="mt-3 font-semibold text-sm" style={{ color: colors.text }}>{s.title}</h3>
                <p className="mt-1 text-xs" style={{ color: colors.textLight }}>{s.desc}</p>
              </div>
            ))}
          </div>
          
          <div className="text-center mt-8">
            <a href="/booking" className="inline-block text-white px-6 py-2.5 rounded-full font-medium text-sm transition-all duration-300 hover:opacity-90" style={{ backgroundColor: colors.accent }}>Booking Sekarang</a>
          </div>
        </div>
      </section>

      {/* CUSTOMER REVIEWS */}
      <section className="py-16 gsap-section" style={{ backgroundColor: colors.base }}>
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-10">
            <span className="inline-block px-3 py-1 rounded-full mb-4 text-xs font-semibold tracking-wide" style={{ backgroundColor: colors.accentLight, color: colors.accent }}>TESTIMONI</span>
            <h2 className="text-3xl font-bold" style={{ color: colors.text }}>Pelanggan Puas</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              { name: 'Budi Santoso', review: 'Pelayanan sangat memuaskan! Mobil jadi kinclong seperti baru. Pasti balik lagi.', rating: 5 },
              { name: 'Dewi Kartika', review: 'Tim sangat profesional dan teliti. AC mobil sekarang dingin maksimal!', rating: 5 },
              { name: 'Andi Wijaya', review: 'Hasil detailing luar biasa. Worth the price. Highly recommended!', rating: 5 },
            ].map((client, idx) => (
              <div key={idx} className="bg-white p-5 rounded-xl shadow-sm">
                <div className="flex gap-0.5 mb-3">
                  {[...Array(client.rating)].map((_, i) => (
                    <span key={i} className="text-sm" style={{ color: colors.accent }}>★</span>
                  ))}
                </div>
                <p className="text-sm mb-4 leading-relaxed" style={{ color: colors.textMuted }}>"{client.review}"</p>
                <div className="flex items-center gap-2 pt-3 border-t" style={{ borderColor: colors.accentLight }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium" style={{ backgroundColor: colors.accent }}>
                    {client.name.charAt(0)}
                  </div>
                  <span className="font-medium text-sm" style={{ color: colors.text }}>{client.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-12 gsap-section" style={{ backgroundColor: colors.accent }}>
        <div className="max-w-2xl mx-auto px-6 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Siap mobil Anda kinclong?</h2>
          <p className="text-white/80 text-sm mb-6">Booking sekarang dan nikmati layanan cepat, rapi, dan terpercaya.</p>
          <a href="/booking" className="gsap-cta inline-block px-6 py-2.5 rounded-full font-medium text-sm transition-all duration-300 hover:scale-105" style={{ backgroundColor: colors.base, color: colors.accent }}>
            Booking Sekarang
          </a>
        </div>
      </section>
    </div>
  );
};

export default Home;
