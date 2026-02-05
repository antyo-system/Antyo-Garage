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

// 🎨 Color Palette
const colors = {
  base: '#FFFBDB',      // Off-white hangat - 60-70%
  text: '#000000',      // Primary text - 20-25%
  textMuted: 'rgba(0,0,0,0.85)', // Body text (softer)
  textLight: 'rgba(0,0,0,0.6)',  // Secondary text
  accent: '#2E4057',    // Deep muted blue - 5-10%
  accentHover: '#1D2A3A', // Darker accent for hover
  accentLight: 'rgba(46,64,87,0.1)', // Light accent background
}

const Home = () => {
  const [carouselIndex, setCarouselIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [servicesSliderIndex, setServicesSliderIndex] = useState(0) // reserved for future grouping logic
  const [servicesPaused, setServicesPaused] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [startX, setStartX] = useState(0)
  const [scrollLeft, setScrollLeft] = useState(0)
  const [touchStartX, setTouchStartX] = useState(0)
  const [dragThreshold, setDragThreshold] = useState(8)
  const [hasDragged, setHasDragged] = useState(false)
  const [expandedServiceId, setExpandedServiceId] = useState<string | null>(null)
  const pageRef = useRef<HTMLDivElement | null>(null)
  const sliderRef = useRef<HTMLDivElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const videoSectionRef = useRef<HTMLDivElement | null>(null)
  const autoSlideTimeoutRef = useRef<number | null>(null)
  const servicesPausedRef = useRef(false)
  const isMobileRef = useRef(false)
  const [isMobile, setIsMobile] = useState(false)
  
  // Video scroll optimization refs
  const videoTargetTimeRef = useRef(0)
  const videoCurrentTimeRef = useRef(0)
  const videoRafRef = useRef<number | null>(null)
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
    { name: 'Carwash + Fogging', slug: 'carwash-fogging', img: carwashFoggingImg, short: 'Paket cuci mobil lengkap dengan fogging disinfektan.' },
    { name: 'Paket Add-On', slug: 'paket-addon', img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64', short: 'Tambahan untuk carwash standar dengan layanan premium.' },
    { name: 'Servis AC Mobil', slug: 'service-ac-mobil', img: serviceAcImg, short: 'Pembersihan & pengecekan AC untuk performa optimal.' },
    { name: 'Paket Ekonomis', slug: 'paket-ekonomis', img: 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a', short: 'Paket lengkap harga terjangkau untuk semua kebutuhan.' },
    { name: 'Paket Premium', slug: 'paket-premium', img: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13', short: 'Paket lengkap premium dengan finishing terbaik.' },
    { name: 'Poles Jamur Kaca', slug: 'poles-kaca', img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64', short: 'Layanan poles kaca anti jamur untuk visibilitas maksimal.' },
    { name: 'Nano Burn', slug: 'nano-burn', img: nanoBurnImg, short: 'Nano coating protection untuk kilau & daya tahan maksimal.' },
  ]

  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setCarouselIndex((i) => (i + 1) % 2), 3000)
    return () => clearInterval(id)
  }, [paused])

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

      const cardWidth = 384 + 32 // w-96 + gap-8
      const scrollAmount = cardWidth * 3 // 3 cards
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
    }, isMobileRef.current ? 6500 : 5000) // 6.5s for mobile, 5s for desktop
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

  // animate carousel transform with GSAP for smoother transitions
  useEffect(() => {
    const el = pageRef.current?.querySelector('.carousel-inner') as HTMLElement | null
    if (!el) return
    gsap.to(el, { xPercent: -carouselIndex * 100, duration: 0.9, ease: 'power2.inOut' })

    // animate active indicator scale briefly
    const indicators = pageRef.current?.querySelectorAll('.carousel-indicator')
    indicators?.forEach((btn: any, i) => {
      if (i === carouselIndex) gsap.to(btn, { scale: 1.25, backgroundColor: colors.accent, duration: 0.28, ease: 'power2.out' })
      else gsap.to(btn, { scale: 1, backgroundColor: '#D1D5DB', duration: 0.28, ease: 'power2.out' })
    })
  }, [carouselIndex])

  // Handle drag functionality for services slider
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    setStartX(e.pageX - sliderRef.current!.offsetLeft)
    setScrollLeft(sliderRef.current!.scrollLeft)
    setServicesPaused(true)
    setHasDragged(false)
  }

  const handleMouseLeave = () => {
    setIsDragging(false)
    setServicesPaused(false)
  }

  const handleMouseUp = () => {
    setIsDragging(false)
    setServicesPaused(false)
    setHasDragged(false)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    const x = e.pageX - sliderRef.current!.offsetLeft
    const walk = (x - startX) * 0.4
    sliderRef.current!.scrollLeft = scrollLeft - walk

    // Check if moved beyond threshold
    if (Math.abs(x - startX) > dragThreshold) {
      setHasDragged(true)
    }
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

    if (Math.abs(touchX - touchStartX) > dragThreshold) {
      setHasDragged(true)
    }
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
    setServicesPaused(false)
  }

  useEffect(() => {
    // Advanced GSAP animations & ScrollTrigger (scoped to this page)
    gsap.registerPlugin(ScrollTrigger)
    const ctx = gsap.context(() => {
      // Video scroll trigger with smooth interpolation
      if (videoRef.current && videoSectionRef.current) {
        const video = videoRef.current
        
        // Smooth video time updater using requestAnimationFrame
        const smoothVideoUpdate = () => {
          if (!videoRef.current) return
          
          const target = videoTargetTimeRef.current
          const current = videoCurrentTimeRef.current
          
          // Smooth interpolation (lerp) - adjust 0.08 for smoothness (lower = smoother but slower)
          const lerpFactor = 0.08
          const newTime = current + (target - current) * lerpFactor
          
          // Only update if difference is significant (reduces unnecessary seeks)
          if (Math.abs(newTime - current) > 0.01) {
            videoCurrentTimeRef.current = newTime
            videoRef.current.currentTime = newTime
          }
          
          videoRafRef.current = requestAnimationFrame(smoothVideoUpdate)
        }
        
        // Wait for video metadata to load
        const setupVideoScrollTrigger = () => {
          const videoDuration = video.duration || 10
          
          // Initialize refs
          videoTargetTimeRef.current = 0
          videoCurrentTimeRef.current = 0
          
          // Start the smooth update loop
          videoRafRef.current = requestAnimationFrame(smoothVideoUpdate)
          
          ScrollTrigger.create({
            trigger: videoSectionRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true, // Use true for native smoothing
            onUpdate: (self) => {
              // Only update target time, let RAF handle the actual seeking
              videoTargetTimeRef.current = self.progress * videoDuration
            },
          })
        }

        if (video.readyState >= 1) {
          setupVideoScrollTrigger()
        } else {
          video.addEventListener('loadedmetadata', setupVideoScrollTrigger, { once: true })
        }
      }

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
      gsap.from('.service-card', {
        rotateX: -6,
        y: 30,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        transformOrigin: 'center top',
        ease: 'back.out(1.2)'
      })

      // Hover interactions on service cards (add/remove listeners scoped)
      const cardEls = gsap.utils.toArray('.service-card') as HTMLElement[]
      cardEls.forEach((el) => {
        const enter = () => {
          gsap.to(el, { scale: 1.05, y: -6, boxShadow: '0 30px 50px rgba(0,0,0,0.18)', duration: 0.35, ease: 'power3.out' })
        }
        const leave = () => {
          gsap.to(el, { scale: 1, y: 0, boxShadow: '0 10px 20px rgba(0,0,0,0.08)', duration: 0.35, ease: 'power3.out' })
        }
        el.addEventListener('mouseenter', enter)
        el.addEventListener('mouseleave', leave)
        el.addEventListener('focus', enter)
        el.addEventListener('blur', leave)
      })

      // Initial subtle entrance for carousel slides (staggered)
      // Note: Using try-catch to suppress warning if carousel-slide elements not found
      const carouselSlides = pageRef.current?.querySelectorAll('.carousel-slide')
      if (carouselSlides && carouselSlides.length > 0) {
        gsap.from('.carousel-slide', { opacity: 0, y: 20, duration: 0.8, stagger: 0.12, ease: 'power2.out' })
      }

      // Animate indicators when active using ScrollTrigger for visibility
      gsap.utils.toArray('.carousel-indicator').forEach((btn: any, i: number) => {
        btn.addEventListener('mouseenter', () => gsap.to(btn, { scale: 1.15, duration: 0.18 }))
        btn.addEventListener('mouseleave', () => gsap.to(btn, { scale: 1, duration: 0.18 }))
      })
    }, pageRef)
    return () => {
      // Cleanup RAF on unmount
      if (videoRafRef.current) {
        cancelAnimationFrame(videoRafRef.current)
      }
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
      <section className="py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-5 md:px-12 lg:px-16">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4" style={{ color: colors.text }}>
              Perawatan Mobil Profesional
            </h2>
            <p style={{ color: colors.textLight }} className="max-w-2xl mx-auto text-lg">
              Bersih. Rapi. Terawat.
            </p>
          </div>

          <div className="relative group">
            {/* Slider Container - Shows 3 cards, draggable */}
            <div
              ref={sliderRef}
              className="overflow-x-auto scrollbar-hide cursor-grab active:cursor-grabbing md:cursor-grab"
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
              <div className="flex gap-4 md:gap-8 w-max px-4 md:px-0">
                {services.map((s, index) => (
                  <div key={s.slug} className="flex-shrink-0 relative">
                    {/* CARD */}
                    <div className="w-96 h-64 relative rounded-2xl overflow-hidden shadow-lg group/card select-none">
                      {/* Full image background */}
                      <img
                        src={s.img}
                        draggable="false"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover/card:scale-105"
                      />

                      {/* Base subtle gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />

                      {/* Hover dark overlay */}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/card:opacity-60 transition-opacity duration-300 ease-out pointer-events-none" />

                      {/* Book Now button top-right */}
                      <button
                        onClick={() => navigate(`/booking`, { state: { service: s } })}
                        className="absolute top-4 right-4 hover:opacity-90 px-3 py-1 rounded-full text-xs font-medium transition-colors z-10"
                        style={{ backgroundColor: colors.base, color: colors.accent }}
                      >
                        Book Now
                      </button>

                      {/* Text & play icon bottom-left */}
                      <div className="absolute bottom-4 left-4 right-4 z-10">
                        <div className="flex items-center gap-4">
                          {/* Text container - left side */}
                          <div className="flex-1 min-w-0">
                            {/* Title - always visible, bottom-left */}
                            <h3 className="text-white font-semibold text-lg line-clamp-1 truncate">
                              {s.name}
                            </h3>
                            {/* Subtitle - hover only, single line */}
                            <p className="text-white/80 text-sm line-clamp-1 truncate opacity-0 translate-y-1 group-hover/card:opacity-100 group-hover/card:translate-y-0 transition-all duration-250 ease-out">
                              {s.short}
                            </p>
                          </div>

                          {/* Play button - hover only, aligned with text */}
                          <button
                            onClick={() => {
                              if (expandedServiceId !== s.slug) {
                                setServicesPaused(true)
                              } else {
                                setServicesPaused(false)
                              }
                              setExpandedServiceId(expandedServiceId === s.slug ? null : s.slug)
                            }}
                            className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center opacity-0 scale-90 group-hover/card:opacity-100 group-hover/card:scale-100 transition-all duration-250 ease-out hover:bg-white/30 flex-shrink-0"
                            aria-label="View details"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="w-5 h-5 text-white"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                            >
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* DETAIL PANEL - Compact box overlay */}
                    {expandedServiceId === s.slug && (
                      <>
                        {/* Backdrop overlay */}
                        <div className="fixed inset-0 bg-black/20 z-40" onClick={() => { setExpandedServiceId(null); setServicesPaused(false) }} />
                        
                        {/* Panel - compact box that overlays content */}
                        <div className="fixed z-50 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 p-5 animate-in fade-in zoom-in-95 duration-300" style={{ top: 'calc(50% + 120px)', left: '50%', transform: 'translateX(-50%)' }}>
                          <div className="flex items-start justify-between mb-3">
                            <h3 className="text-sm font-bold text-gray-900 pr-2">{s.name}</h3>
                            <button
                              onClick={() => {
                                setExpandedServiceId(null)
                                setServicesPaused(false)
                              }}
                              className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
                              aria-label="Close details"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M18 6L6 18M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                          
                          <p className="text-xs text-gray-700 mb-4 leading-relaxed">
                            Layanan premium yang dirancang khusus untuk pemilik mobil modern. Kami menyediakan perawatan lengkap dari pembersihan hingga finishing dengan teknisi berpengalaman dan produk berkualitas tinggi untuk hasil maksimal dan memuaskan.
                          </p>

                          <div className="text-center border-t pt-3">
                            <span className="text-xs text-gray-500">Harga Paket: </span>
                            <span className="text-base font-semibold text-orange-600">Rp 150.000</span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation Arrows - hidden on mobile, only visible on desktop section hover */}
            <button
              onClick={() => {
                if (sliderRef.current) {
                  const cardWidth = isMobile ? window.innerWidth * 0.85 + 16 : 384 + 32
                  const scrollAmount = isMobile ? cardWidth : cardWidth * 3
                  sliderRef.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' })
                }
              }}
              className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-12 h-12 bg-white shadow-lg rounded-full items-center justify-center hover:bg-gray-50 transition-all duration-300 opacity-0 group-hover:opacity-100"
              aria-label="Previous service"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <button
              onClick={() => {
                if (sliderRef.current) {
                  const cardWidth = isMobile ? window.innerWidth * 0.85 + 16 : 384 + 32
                  const scrollAmount = isMobile ? cardWidth : cardWidth * 3
                  sliderRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' })
                }
              }}
              className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-12 h-12 bg-white shadow-lg rounded-full items-center justify-center hover:bg-gray-50 transition-all duration-300 opacity-0 group-hover:opacity-100"
              aria-label="Next service"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      {/* CAFE & PRODUCT CAROUSEL SHOWCASE */}
      <section className="relative py-20 gsap-section overflow-hidden" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div className="carousel-container relative" ref={pageRef}>
          {/* Carousel Inner */}
          <div className="carousel-inner flex transition-all duration-900 ease-in-out-cubic">
            
            {/* SLIDE 1: CAFE - Teman Terbaik Saat Menunggu */}
            <div className="w-full flex-shrink-0 px-6">
              <div className="max-w-7xl mx-auto py-12">
                <div className="rounded-3xl p-8 md:p-12" style={{ backgroundColor: colors.base }}>
                  <div className="max-w-4xl mx-auto text-center mb-12">
                    <div className="inline-block px-3 py-1 rounded-full mb-4 text-xs font-semibold" style={{ backgroundColor: colors.accentLight, color: colors.accent }}>CAFE MENU</div>
                    <h3 className="text-3xl md:text-4xl font-bold" style={{ color: colors.text }}>Teman Terbaik Saat Menunggu</h3>
                    <p className="mt-3 text-lg" style={{ color: colors.textMuted }}>Kopi hangat, minuman segar, & makanan yang bikin waktu terasa lebih cepat.</p>
                  </div>

                  {/* Minimalis 3-card layout */}
                  <div className="flex flex-col md:flex-row items-stretch justify-center gap-6">
                    {/* Left: Matcha */}
                    <div className="group relative bg-white rounded-2xl overflow-hidden w-full md:w-1/3 transition-all duration-500 hover:shadow-xl">
                      <div className="relative overflow-hidden">
                        <img src={matchaImg} alt="Matcha Latte" className="w-full h-auto transition-transform duration-500 group-hover:scale-105" />
                        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-xs px-2 py-1 rounded-full font-medium" style={{ color: colors.text }}>Recommended</div>
                      </div>
                      <div className="p-4">
                        <h4 className="font-bold text-lg" style={{ color: colors.text }}>🍵 Matcha Latte</h4>
                        <p className="text-sm mt-1" style={{ color: colors.textLight }}>Lembut, creamy, menenangkan</p>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="text-sm font-medium" style={{ color: colors.text }}>Rp 18.000</div>
                        </div>
                      </div>
                    </div>

                    {/* Center: Mie Ayam (Best Seller) */}
                    <div className="group relative bg-white rounded-2xl overflow-hidden w-full md:w-1/3 transition-all duration-500 md:scale-105 z-10 shadow-xl hover:shadow-2xl">
                      <div className="relative overflow-hidden">
                        <img src={mieayamImg} alt="Mie Ayam" className="w-full h-auto transition-transform duration-500 group-hover:scale-105" />
                        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-xs px-2 py-1 rounded-full font-medium" style={{ color: colors.text }}>Best Seller 🔥</div>
                      </div>
                      <div className="p-4">
                        <h4 className="font-bold text-lg" style={{ color: colors.text }}>🍜 Mie Ayam</h4>
                        <p className="text-sm mt-1" style={{ color: colors.textLight }}>Gurih manis, hangat</p>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="text-sm font-medium" style={{ color: colors.text }}>Rp 25.000</div>
                        </div>
                      </div>
                    </div>

                    {/* Right: Kopi Gula Aren */}
                    <div className="group relative bg-white rounded-2xl overflow-hidden w-full md:w-1/3 transition-all duration-500 hover:shadow-xl">
                      <div className="relative overflow-hidden">
                        <img src={kopsuarenImg} alt="Kopi Gula Aren" className="w-full h-auto transition-transform duration-500 group-hover:scale-105" />
                        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-xs px-2 py-1 rounded-full font-medium" style={{ color: colors.text }}>Favorit</div>
                      </div>
                      <div className="p-4">
                        <h4 className="font-bold text-lg" style={{ color: colors.text }}>☕ Kopi Gula Aren</h4>
                        <p className="text-sm mt-1" style={{ color: colors.textLight }}>Manis & pahit seimbang</p>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="text-sm font-medium" style={{ color: colors.text }}>Rp 15.000</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="text-center mt-10">
                    <a href="/booking" className="inline-block text-white px-8 py-3 rounded-full font-semibold transition-all duration-300 hover:scale-105" style={{ backgroundColor: colors.accent }}>Pesan Menu</a>
                  </div>
                </div>
              </div>
            </div>

            {/* SLIDE 2: PRODUCT - Perawatan Mobil Dimulai dari Produk */}
            <div className="w-full flex-shrink-0 px-6">
              <div className="max-w-7xl mx-auto py-12" style={{ backgroundColor: colors.accent, borderRadius: '1.5rem', padding: '3rem 1.5rem' }}>
                
                {/* Headline */}
                <div className="text-center mb-12">
                  <div className="inline-block px-4 py-2 rounded-full mb-4" style={{ backgroundColor: 'rgba(255,251,219,0.15)' }}>
                    <span className="text-xs font-semibold tracking-wider uppercase" style={{ color: 'rgba(255,251,219,0.7)' }}>Produk Profesional</span>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: colors.base }}>
                    Perawatan Mobil Dimulai dari<br/>Produk yang Tepat
                  </h2>
                </div>

                {/* 2 Product Cards - 50:50 Split */}
                <div className="flex flex-col md:flex-row gap-8 mb-10">
                  
                  {/* Product 1: Polish Ban */}
                  <div className="group flex-1 rounded-2xl overflow-hidden transition-all duration-500" style={{ backgroundColor: colors.base }}>
                    <div className="relative h-60 overflow-hidden" style={{ backgroundColor: colors.accentLight }}>
                      <img 
                        src="https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=800&q=80" 
                        alt="Polish Ban Premium" 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                      <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm" style={{ backgroundColor: colors.accent, color: colors.base }}>Premium</div>
                    </div>
                    
                    <div className="p-6">
                      <h3 className="text-xl font-bold mb-2" style={{ color: colors.text }}>Polish Ban Premium</h3>
                      <p className="mb-4 text-base" style={{ color: colors.textMuted }}>Ban hitam pekat, tampilan gagah</p>
                      <ul className="space-y-2" style={{ color: colors.textLight }}>
                        <li className="flex items-start text-sm">
                          <span className="mr-2" style={{ color: colors.accent }}>✓</span>
                          <span>Kilap natural (tidak lengket)</span>
                        </li>
                        <li className="flex items-start text-sm">
                          <span className="mr-2" style={{ color: colors.accent }}>✓</span>
                          <span>Tahan lama & anti kusam</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Product 2: Shampoo */}
                  <div className="group flex-1 rounded-2xl overflow-hidden transition-all duration-500" style={{ backgroundColor: colors.base }}>
                    <div className="relative h-60 overflow-hidden" style={{ backgroundColor: colors.accentLight }}>
                      <img 
                        src="https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=800&q=80" 
                        alt="Shampoo Touchless pH Balance" 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                      <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm" style={{ backgroundColor: colors.accent, color: colors.base }}>pH Balance</div>
                    </div>
                    
                    <div className="p-6">
                      <h3 className="text-xl font-bold mb-2" style={{ color: colors.text }}>Shampoo Touchless</h3>
                      <p className="mb-4 text-base" style={{ color: colors.textMuted }}>Bersih maksimal tanpa merusak cat</p>
                      <ul className="space-y-2" style={{ color: colors.textLight }}>
                        <li className="flex items-start text-sm">
                          <span className="mr-2" style={{ color: colors.accent }}>✓</span>
                          <span>pH seimbang, aman untuk coating</span>
                        </li>
                        <li className="flex items-start text-sm">
                          <span className="mr-2" style={{ color: colors.accent }}>✓</span>
                          <span>Angkat kotoran tanpa sentuhan</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* CTA */}
                <div className="text-center">
                  <a 
                    href="/booking" 
                    className="inline-block px-8 py-3 rounded-full font-semibold text-sm tracking-wide transition-all duration-300 hover:scale-105" 
                    style={{ backgroundColor: colors.base, color: colors.accent }}
                  >
                    Booking Layanan Sekarang
                  </a>
                </div>

              </div>
            </div>

          </div>
        </div>

        {/* Carousel Indicators */}
        <div className="flex items-center justify-center gap-3 mt-8">
          <button
            onClick={() => setCarouselIndex(0)}
            className="carousel-indicator w-3 h-3 rounded-full transition-all duration-300"
            style={{
              backgroundColor: carouselIndex === 0 ? colors.accent : '#D1D5DB',
              transform: `scale(${carouselIndex === 0 ? 1.3 : 1})`
            }}
          />
          <button
            onClick={() => setCarouselIndex(1)}
            className="carousel-indicator w-3 h-3 rounded-full transition-all duration-300"
            style={{
              backgroundColor: carouselIndex === 1 ? colors.accent : '#D1D5DB',
              transform: `scale(${carouselIndex === 1 ? 1.3 : 1})`
            }}
          />
        </div>

      </section>

      {/* SCROLL-TRIGGERED VIDEO SECTION */}
      <section 
        ref={videoSectionRef}
        className="relative w-full h-[200vh]"
        style={{ backgroundColor: colors.base }}
      >
        <div className="sticky top-0 w-full h-screen flex items-center justify-center py-12">
          <div className="max-w-5xl w-full mx-auto px-6">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl" style={{ willChange: 'transform' }}>
              <video
                ref={videoRef}
                className="w-full h-auto"
                src={productVideo}
                muted
                playsInline
                preload="auto"
                style={{ 
                  willChange: 'contents',
                  backfaceVisibility: 'hidden',
                  transform: 'translateZ(0)'
                }}
              />
              {/* Optional overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
            </div>
            
            {/* Scroll indicator */}
            <div className="mt-6 flex flex-col items-center gap-2" style={{ color: colors.textLight }}>
              <span className="text-sm font-medium tracking-wide">Scroll untuk melihat</span>
              <div className="w-6 h-10 border-2 rounded-full flex justify-center pt-2" style={{ borderColor: colors.accent }}>
                <div className="w-1.5 h-3 rounded-full animate-bounce" style={{ backgroundColor: colors.accent }} />
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* KENAPA PILIH KAMI */}
      <section className="py-20 gsap-section" style={{ backgroundColor: colors.base }}>
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-4xl font-bold" style={{ color: colors.text }}>Kenapa Pilih Kami</h2>
            <p className="mt-4" style={{ color: colors.textLight }}>Layanan cepat, staf berpengalaman, dan hasil yang konsisten membuat pelanggan percaya pada kami.</p>
            <ul className="mt-6 space-y-3" style={{ color: colors.textMuted }}>
              <li><span style={{ color: colors.accent }}>✔</span> Cepat & Rapi — layanan efisien tanpa mengurangi kualitas</li>
              <li><span style={{ color: colors.accent }}>✔</span> Alat & Produk Profesional — kami menggunakan bahan berkualitas</li>
              <li><span style={{ color: colors.accent }}>✔</span> Garansi Kepuasan — jika tidak puas, kami bantu perbaiki</li>
            </ul>
          </div>

          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <h3 className="text-3xl font-bold" style={{ color: colors.accent }}>12,025</h3>
              <p style={{ color: colors.textLight }}>Pekerjaan Selesai</p>
            </div>
            <div>
              <h3 className="text-3xl font-bold" style={{ color: colors.accent }}>1,050</h3>
              <p style={{ color: colors.textLight }}>Staf Profesional</p>
            </div>
            <div>
              <h3 className="text-3xl font-bold" style={{ color: colors.accent }}>10,000+</h3>
              <p style={{ color: colors.textLight }}>Pelanggan Puas</p>
            </div>
          </div>
        </div>
      </section>
      {/* CARA BOOKING (3 langkah ringkas) */}
      <section className="max-w-7xl mx-auto px-6 py-20 gsap-section">
        <h2 className="text-4xl font-bold text-center mb-8" style={{ color: colors.text }}>Cara Booking</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {step: '1', title: 'Pilih Layanan & Paket', desc: 'Pilih layanan yang Anda butuhkan dan paket yang cocok.'},
            {step: '2', title: 'Pilih Jadwal & Konfirmasi', desc: 'Tentukan tanggal & jam, lalu konfirmasi pemesanan.'},
            {step: '3', title: 'Datang & Nikmati', desc: 'Datang sesuai jadwal — kami akan merawat kendaraan Anda.'},
          ].map((s) => (
            <div key={s.step} className="bg-white p-6 rounded-2xl shadow text-center">
              <div className="w-12 h-12 rounded-full text-white mx-auto flex items-center justify-center font-bold" style={{ backgroundColor: colors.accent }}>{s.step}</div>
              <h3 className="mt-4 font-semibold" style={{ color: colors.text }}>{s.title}</h3>
              <p className="mt-2 text-sm" style={{ color: colors.textLight }}>{s.desc}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-8">
          <a href="/booking" className="text-white px-6 py-3 rounded-full font-semibold transition-all duration-300 hover:opacity-90" style={{ backgroundColor: colors.accent }}>Booking Sekarang</a>
        </div>
      </section>

      {/* OUR HAPPY CLIENTS - CUSTOMER REVIEWS */}
      <section className="py-20 gsap-section">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-12" style={{ color: colors.text }}>Our happy clients</h2>

          {/* Reviews Grid */}
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'James Robertson',
                review: 'The attention to detail was incredible. My car looks brand new and the customer service was exceptional. Highly recommend!',
                rating: 5,
                image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=60'
              },
              {
                name: 'Sarah Johnson',
                review: 'Fantastic experience from start to finish. The team was professional and thorough. My car has never looked better!',
                rating: 5,
                image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=60'
              },
              {
                name: 'Mike Miller',
                review: 'Outstanding detailing service! They went above and beyond my expectations. Will definitely be coming back.',
                rating: 5,
                image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=60'
              },
            ].map((client, idx) => (
              <div key={idx} className="bg-white p-8 rounded-lg">
                {/* Rating Stars */}
                <div className="flex gap-1 mb-4">
                  {[...Array(client.rating)].map((_, i) => (
                    <span key={i} style={{ color: colors.accent }} className="text-lg">★</span>
                  ))}
                </div>

                {/* Review Text */}
                <p className="mb-6 text-sm leading-relaxed" style={{ color: colors.textMuted }}>"{client.review}"</p>

                {/* Client Info */}
                <div className="flex items-center gap-3 pt-4">
                  <img 
                    src={client.image} 
                    alt={client.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="font-semibold text-sm" style={{ color: colors.text }}>{client.name}</h4>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="text-white py-16 gsap-section" style={{ backgroundColor: colors.accent }}>
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold">Siap mobil Anda kinclong?</h2>
          <p className="mt-2 opacity-90">Booking sekarang dan nikmati layanan cepat, rapi, dan terpercaya.</p>
          <div className="mt-6">
            <a href="/booking" aria-label="Booking Sekarang" className="gsap-cta px-6 py-3 rounded-full font-semibold focus:outline-none focus:ring-4 focus:ring-white/30 transition-all duration-300 hover:opacity-90" style={{ backgroundColor: colors.base, color: colors.accent }}>Booking Sekarang</a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
