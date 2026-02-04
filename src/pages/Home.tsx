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
  const pageRef = useRef<HTMLDivElement | null>(null)
  const sliderRef = useRef<HTMLDivElement | null>(null)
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
    const id = setInterval(() => setCarouselIndex((i) => (i + 1) % 2), 5000)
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
      if (i === carouselIndex) gsap.to(btn, { scale: 1.25, backgroundColor: '#F97316', duration: 0.28, ease: 'power2.out' })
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
    return () => ctx.revert()
  }, [])

  return (
    <div ref={pageRef} className="bg-white text-gray-900">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <BeforeAfterSlider
            before={mkotor}
            after={mbersih}
            title="Hero Before/After"
            className="w-full h-full rounded-none"
            start={50}
            hideLabels={true}
          />
        </div>
        <div className="absolute inset-0 bg-black/50 pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-32 pointer-events-none">
          <h1 className="gsap-hero-title text-6xl md:text-8xl font-extrabold text-white">
            Cuci Mobil & Motor Bersih, Cepat, Bisa Booking
          </h1>


          <div className="mt-8 flex items-center gap-3">
            <a href="/booking" aria-label="Booking Sekarang" className="gsap-cta bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-full font-semibold inline-flex items-center pointer-events-auto focus:outline-none focus:ring-4 focus:ring-orange-200">
              📅 Booking Sekarang
            </a>
            <a href="https://maps.app.goo.gl/j2gvqxFmMxwK7CFR7" target="_blank" rel="noreferrer" aria-label="Lihat Lokasi" className="gsap-cta bg-white bg-opacity-20 text-white px-6 py-3 rounded-full font-semibold inline-flex items-center pointer-events-auto focus:outline-none focus:ring-4 focus:ring-white/20">
              📍 Lihat Lokasi
            </a>
          </div>


        </div>
      </section>

      {/* SERVICES CARD */}
      <section className="py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-5 md:px-12 lg:px-16">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">
              Perawatan Mobil Profesional<br />
              Dari Kendaraan Harian hingga Finishing Premium
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Dirancang untuk pemilik mobil harian yang mengutamakan kebersihan, kenyamanan, dan perawatan yang rapi.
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
                  <div
                    key={s.slug}
                    className="flex-shrink-0 w-96 h-64 relative rounded-2xl overflow-hidden shadow-lg group/card cursor-pointer select-none"
                    onClick={() => {
                      if (hasDragged) {
                        setHasDragged(false)
                        return
                      }
                      navigate(`/booking`, { state: { service: s } })
                    }}
                  >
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
                    <button className="absolute top-4 right-4 bg-white/90 hover:bg-white text-gray-900 px-3 py-1 rounded-full text-xs font-medium transition-colors z-10">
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
                        <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center opacity-0 scale-90 group-hover/card:opacity-100 group-hover/card:scale-100 transition-all duration-250 ease-out">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5 text-white"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </div>
                      </div>
                    </div>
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

      {/* CAFE & ETALASE PRODUK */}
      <section className="max-w-7xl mx-auto px-6 py-20 gsap-section">
        <div className="rounded-2xl bg-amber-50 p-6">
          <div className="max-w-4xl mx-auto text-center mb-8">
            <h3 className="text-2xl md:text-3xl font-extrabold">Teman Terbaik Saat Menunggu</h3>
            <p className="mt-2 text-gray-700">Kopi hangat, minuman segar, dan makanan yang bikin waktu terasa lebih cepat.</p>
          </div>

          {/* 3-card focused layout */}
          <div className="flex flex-col md:flex-row items-end justify-center gap-6">
            {/* Left: Matcha */}
            <div className="group relative bg-white rounded-2xl overflow-hidden w-full md:w-1/3 transform transition-all duration-500 md:scale-100">
              <div className="relative h-44 overflow-hidden">
                <img src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80" alt="Matcha Creamy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute top-3 left-3 bg-white/90 text-xs px-2 py-1 rounded-full font-medium text-gray-800">Recommended</div>
              </div>
              <div className="p-4">
                <h4 className="font-bold text-lg">🍵 Matcha Creamy</h4>
                <p className="text-sm text-gray-600 mt-1 truncate">Lembut, creamy, menenangkan — cocok sambil scroll Instagram</p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="text-sm font-medium text-gray-800">Rp 18.000</div>
                  <button className="opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition duration-300 bg-orange-500 text-white px-3 py-1 rounded-full text-sm">Pesan</button>
                </div>
              </div>
            </div>

            {/* Center: Mie Ayam (Best Seller) */}
            <div className="group relative bg-white rounded-2xl overflow-hidden w-full md:w-1/3 transform transition-all duration-500 md:scale-105 z-10 shadow-md hover:shadow-2xl">
              <div className="relative h-52 overflow-hidden">
                <img src="https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=800&q=80" alt="Mie Ayam Nyaman" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                <div className="absolute top-3 left-3 bg-white/95 text-xs px-2 py-1 rounded-full font-medium text-gray-900">Best Seller 🔥</div>
              </div>
              <div className="p-4">
                <h4 className="font-bold text-lg">🍜 Mie Ayam Nyaman</h4>
                <p className="text-sm text-gray-600 mt-1">Gurih manis, hangat, bikin betah nunggu mobil</p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="text-sm font-medium text-gray-800">Rp 25.000</div>
                  <button className="opacity-100 translate-y-0 transition duration-300 bg-orange-500 text-white px-3 py-1 rounded-full text-sm hover:bg-orange-600">Pesan</button>
                </div>
              </div>
            </div>

            {/* Right: Kopi Gula Aren */}
            <div className="group relative bg-white rounded-2xl overflow-hidden w-full md:w-1/3 transform transition-all duration-500 md:scale-100">
              <div className="relative h-44 overflow-hidden">
                <img src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80" alt="Kopi Gula Aren" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute top-3 left-3 bg-white/90 text-xs px-2 py-1 rounded-full font-medium text-gray-800">Favorit</div>
              </div>
              <div className="p-4">
                <h4 className="font-bold text-lg">☕ Kopi Gula Aren</h4>
                <p className="text-sm text-gray-600 mt-1 truncate">Manis & pahit seimbang, repeat order friendly</p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="text-sm font-medium text-gray-800">Rp 15.000</div>
                  <button className="opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition duration-300 bg-orange-500 text-white px-3 py-1 rounded-full text-sm">Pesan</button>
                </div>
              </div>
            </div>
          </div>

          {/* CTA bawah */}
          <div className="text-center mt-8">
            <a href="/booking" aria-label="Pesan Menu Sekarang" className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-full font-semibold inline-block">🟠 Pesan Menu Sekarang</a>
            <div className="text-sm text-gray-600 mt-2">Siap dalam hitungan menit ☕</div>
          </div>
        </div>
      </section>

      {/* KENAPA PILIH KAMI */}
      <section className="bg-gray-50 py-20 gsap-section">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-4xl font-bold">Kenapa Pilih Kami</h2>
            <p className="mt-4 text-gray-600">Layanan cepat, staf berpengalaman, dan hasil yang konsisten membuat pelanggan percaya pada kami.</p>
            <ul className="mt-6 space-y-3 text-gray-700">
              <li>✔ Cepat & Rapi — layanan efisien tanpa mengurangi kualitas</li>
              <li>✔ Alat & Produk Profesional — kami menggunakan bahan berkualitas</li>
              <li>✔ Garansi Kepuasan — jika tidak puas, kami bantu perbaiki</li>
            </ul>
          </div>

          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <h3 className="text-3xl font-bold">12,025</h3>
              <p className="text-gray-500">Pekerjaan Selesai</p>
            </div>
            <div>
              <h3 className="text-3xl font-bold">1,050</h3>
              <p className="text-gray-500">Staf Profesional</p>
            </div>
            <div>
              <h3 className="text-3xl font-bold">10,000+</h3>
              <p className="text-gray-500">Pelanggan Puas</p>
            </div>
          </div>
        </div>
      </section>
      {/* CARA BOOKING (3 langkah ringkas) */}
      <section className="max-w-7xl mx-auto px-6 py-20 gsap-section">
        <h2 className="text-4xl font-bold text-center mb-8">Cara Booking</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {step: '1', title: 'Pilih Layanan & Paket', desc: 'Pilih layanan yang Anda butuhkan dan paket yang cocok.'},
            {step: '2', title: 'Pilih Jadwal & Konfirmasi', desc: 'Tentukan tanggal & jam, lalu konfirmasi pemesanan.'},
            {step: '3', title: 'Datang & Nikmati', desc: 'Datang sesuai jadwal — kami akan merawat kendaraan Anda.'},
          ].map((s) => (
            <div key={s.step} className="bg-white p-6 rounded-2xl shadow text-center">
              <div className="w-12 h-12 rounded-full bg-orange-500 text-white mx-auto flex items-center justify-center font-bold">{s.step}</div>
              <h3 className="mt-4 font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-gray-500">{s.desc}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-8">
          <a href="/booking" className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-full font-semibold">Booking Sekarang</a>
        </div>
      </section>

      {/* OUR HAPPY CLIENTS - CUSTOMER REVIEWS */}
      <section className="py-20 gsap-section">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-12">Our happy clients</h2>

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
                    <span key={i} className="text-yellow-400 text-lg">★</span>
                  ))}
                </div>

                {/* Review Text */}
                <p className="text-gray-700 mb-6 text-sm leading-relaxed">"{client.review}"</p>

                {/* Client Info */}
                <div className="flex items-center gap-3 pt-4">
                  <img 
                    src={client.image} 
                    alt={client.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="font-semibold text-gray-900 text-sm">{client.name}</h4>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-orange-500 text-white py-16 gsap-section">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold">Siap mobil Anda kinclong?</h2>
          <p className="mt-2 opacity-90">Booking sekarang dan nikmati layanan cepat, rapi, dan terpercaya.</p>
          <div className="mt-6">
            <a href="/booking" aria-label="Booking Sekarang" className="gsap-cta bg-white text-orange-500 px-6 py-3 rounded-full font-semibold focus:outline-none focus:ring-4 focus:ring-white/30">Booking Sekarang</a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
