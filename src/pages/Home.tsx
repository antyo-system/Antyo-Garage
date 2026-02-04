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
  const pageRef = useRef<HTMLDivElement | null>(null)
  const navigate = useNavigate()

  const services = [
    { name: 'Carwash + Fogging', slug: 'carwash-fogging', img: carwashFoggingImg, preview: carwashFoggingImg, short: 'Paket cuci mobil lengkap dengan fogging disinfektan.' },
    { name: 'Service AC Mobil', slug: 'service-ac-mobil', img: serviceAcImg, preview: serviceAcImg, short: 'Pembersihan & pengecekan AC untuk performa optimal.' },
    { name: 'Nano Burn', slug: 'nano-burn', img: nanoBurnImg, preview: nanoBurnImg, short: 'Nano coating protection untuk kilau & daya tahan maksimal.' },
  ]

  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setCarouselIndex((i) => (i + 1) % 2), 5000)
    return () => clearInterval(id)
  }, [paused])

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
        const preview = el.querySelector('.service-preview') as HTMLElement | null
        const enter = () => {
          gsap.to(el, { scale: 1.05, y: -6, boxShadow: '0 30px 50px rgba(0,0,0,0.18)', duration: 0.35, ease: 'power3.out' })
          if (preview) {
            gsap.killTweensOf(preview)
            gsap.set(preview, { pointerEvents: 'auto' })
            gsap.to(preview, { opacity: 1, duration: 0.35, ease: 'power3.out' })
            // cinematic ken burns effect on background (scale & pan)
            const bg = el.querySelector('img') as HTMLElement | null
            if (bg) gsap.to(bg, { scale: 1.12, xPercent: -6, duration: 5, ease: 'sine.inOut', repeat: -1, yoyo: true })
          }
        }
        const leave = () => {
          gsap.to(el, { scale: 1, y: 0, boxShadow: '0 10px 20px rgba(0,0,0,0.08)', duration: 0.35, ease: 'power3.out' })
          if (preview) {
            gsap.to(preview, { opacity: 0, duration: 0.28, ease: 'power2.inOut', onComplete: () => { gsap.set(preview, { pointerEvents: 'none' }) } })
            const bg = el.querySelector('img') as HTMLElement | null
            if (bg) {
              gsap.killTweensOf(bg)
              gsap.to(bg, { scale: 1, xPercent: 0, duration: 0.6, ease: 'power2.out' })
            }
          }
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
      <section className="max-w-7xl mx-auto px-6 py-20 gsap-section">
        <div className="grid md:grid-cols-3 gap-6">
          {services.map((s) => (
            <div
              key={s.slug}
              className="service-card relative h-56 rounded-2xl overflow-hidden shadow-lg group transition-transform transform-gpu hover:-translate-y-1 hover:shadow-xl focus-within:shadow-xl"
              tabIndex={0}
              role="button"
              aria-label={`Layanan ${s.name}`}
              onClick={() => navigate(`/booking`, { state: { service: s } })}
              onKeyDown={(e) => (e.key === 'Enter' ? navigate(`/booking`, { state: { service: s } }) : null)}
            >
              <img src={s.img} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-300 ease-out" />

              {/* Cinematic preview overlay (hidden by default, animated on hover) */}
              <div className="service-preview absolute inset-0 opacity-0 pointer-events-none bg-black/30 flex items-end">
                <div className="w-full p-4">
                  <div className="flex items-center justify-between text-white">
                    <div>
                      <div className="font-bold text-lg">{s.name}</div>
                      <div className="text-sm opacity-80">{s.short}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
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
