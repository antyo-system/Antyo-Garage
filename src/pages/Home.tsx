import React, { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import BeforeAfterSlider from '../components/BeforeAfterSlider'

const mkotor = new URL('../assets/mkotor.png', import.meta.url).href
const mbersih = new URL('../assets/mbersih.png', import.meta.url).href

const Home = () => {
  const [carouselIndex, setCarouselIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const pageRef = useRef<HTMLDivElement | null>(null)
  const navigate = useNavigate()

  const services = [
    { name: 'Smart Wash', slug: 'smart-wash', img: 'https://images.unsplash.com/photo-1617814075556-3c7c8cfd81c9', preview: 'https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=1200&q=60', short: 'Cuci cepat & rapi untuk eksterior kendaraan.' },
    { name: 'Washing Interior', slug: 'washing-interior', img: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70', preview: 'https://images.unsplash.com/photo-1547045662-4b61da4f6fdd?auto=format&fit=crop&w=1200&q=60', short: 'Deep-clean interior: vacuum, shampoo, & detailing.' },
    { name: 'Service AC', slug: 'service-ac', img: 'https://images.unsplash.com/photo-1581578017245-5d2db2f27f45', preview: 'https://images.unsplash.com/photo-1582719478250-7f8c2a7d3fe8?auto=format&fit=crop&w=1200&q=60', short: 'Pembersihan & pengecekan AC untuk performa optimal.' },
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
      gsap.from('.carousel-slide', { opacity: 0, y: 20, duration: 0.8, stagger: 0.12, ease: 'power2.out' })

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
          <p className="mt-6 max-w-xl text-gray-200 text-lg">
            Jl Pulau Singkap 7 Sukabumi, Bandar Lampung • Cuci cepat, bersih, dan terpercaya.
          </p>

          <div className="mt-8 flex items-center gap-3">
            <a href="/booking" aria-label="Booking Sekarang" className="gsap-cta bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-full font-semibold inline-flex items-center pointer-events-auto focus:outline-none focus:ring-4 focus:ring-orange-200">
              📅 Booking Sekarang
            </a>
            <a href="https://maps.google.com/?q=Jl+Pulau+Singkap+7+Sukabumi+Bandar+Lampung" target="_blank" rel="noreferrer" aria-label="Lihat Lokasi" className="gsap-cta bg-white bg-opacity-20 text-white px-6 py-3 rounded-full font-semibold inline-flex items-center pointer-events-auto focus:outline-none focus:ring-4 focus:ring-white/20">
              📍 Lihat Lokasi
            </a>
          </div>

          <p className="mt-4 text-gray-200 text-sm">Jam buka 08.00 – 22.00 · WA 0813-7466-8183</p>
        </div>
      </section>

      {/* TRUST VISUAL - HASIL KERJA */}
      <section className="max-w-7xl mx-auto px-6 py-20 gsap-section">
        <h2 className="text-4xl font-bold text-center mb-8">Hasil Kerja</h2>
        <p className="text-center text-gray-600 max-w-2xl mx-auto mb-8">Lihat contoh hasil cuci dan detailing kami — sebelum dan sesudah.</p>
        <div className="grid md:grid-cols-2 gap-6">
          <BeforeAfterSlider before={mkotor} after={mbersih} title="Depan Mobil" start={35} />
          <BeforeAfterSlider before={mkotor} after={mbersih} title="Interior" start={60} />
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
              onClick={() => navigate(`/services/${s.slug}`, { state: { service: s } })}
              onKeyDown={(e) => (e.key === 'Enter' ? navigate(`/services/${s.slug}`, { state: { service: s } }) : null)}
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
        <div className="relative">
          <div
            className="overflow-hidden rounded-2xl"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div
              className="flex transition-transform duration-700"
              style={{ transform: `translateX(-${carouselIndex * 100}%)` }}
            >
              {/* Slide 1: Cafe */}
              <div className="w-full flex-shrink-0 p-6 bg-white">
                <div className="md:flex md:items-center md:gap-8">
                  <img src="https://images.unsplash.com/photo-1511920170033-f8396924c348" className="w-full md:w-1/2 h-56 md:h-48 object-cover rounded-xl" />
                  <div className="mt-4 md:mt-0 md:w-1/2">
                    <h3 className="text-2xl font-bold">Cafe</h3>
                    <p className="mt-2 text-gray-600">Nikmati secangkir kopi sambil menunggu mobil dicuci. Menu kopi, minuman ringan, dan cemilan tersedia.</p>
                    <div className="mt-4">
                      <a href="/cafe" className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-full">Lihat Menu Cafe</a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Slide 2: Products */}
              <div className="w-full flex-shrink-0 p-6 bg-white">
                <div className="md:flex md:items-center md:gap-8">
                  <div className="mt-4 md:mt-0 md:w-1/2">
                    <h3 className="text-2xl font-bold">Etalase Produk</h3>
                    <p className="mt-2 text-gray-600">Berbagai produk perawatan & aksesoris: shampoo, lap microfiber, pewangi, dan lainnya.</p>
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-xl overflow-hidden shadow"><img src="https://images.unsplash.com/photo-1612197521880-4f55f9c2d6a9" className="w-full h-24 object-cover"/></div>
                      <div className="rounded-xl overflow-hidden shadow"><img src="https://images.unsplash.com/photo-1587825140708-2d6a3f9f9f0b" className="w-full h-24 object-cover"/></div>
                      <div className="rounded-xl overflow-hidden shadow"><img src="https://images.unsplash.com/photo-1581608733682-6f2e3c8d8a4b" className="w-full h-24 object-cover"/></div>
                      <div className="rounded-xl overflow-hidden shadow"><img src="https://images.unsplash.com/photo-1503602642458-232111445657" className="w-full h-24 object-cover"/></div>
                    </div>
                    <div className="mt-4">
                      <a href="/products" className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-full">Lihat Produk</a>
                    </div>
                  </div>

                  <img src="https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2" className="w-full md:w-1/2 h-56 md:h-48 object-cover rounded-xl mt-4 md:mt-0"/>
                </div>
              </div>
            </div>
          </div>

          {/* Indicators */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {[0,1].map((i) => (
              <button
                key={i}
                onClick={() => setCarouselIndex(i)}
                className={`carousel-indicator w-3 h-3 rounded-full ${carouselIndex === i ? 'bg-orange-500' : 'bg-gray-300'}`}
                aria-label={`slide-${i + 1}`}
              />
            ))}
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
