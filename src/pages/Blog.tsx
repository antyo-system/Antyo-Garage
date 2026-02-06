import React, { useState } from 'react'
import { Calendar, Clock, User, ArrowRight, Search, Tag, ChevronRight } from 'lucide-react'

const colors = {
  base: '#FFFBDB',
  text: '#000000',
  textPrimary: 'rgba(0,0,0,0.85)',
  textLight: 'rgba(0,0,0,0.6)',
  accent: '#2E4057',
  white: '#FFFFFF',
}

interface BlogPost {
  id: string
  title: string
  excerpt: string
  content: string
  author: string
  date: string
  readTime: string
  category: string
  image: string
  featured: boolean
}

const Blog = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const blogPosts: BlogPost[] = [
    {
      id: '1',
      title: 'Tips Merawat Cat Mobil Agar Tetap Mengkilap',
      excerpt: 'Pelajari cara merawat cat mobil dengan benar agar selalu terlihat baru dan mengkilap sepanjang tahun.',
      content: '',
      author: 'Tim IA Garage',
      date: '5 Feb 2026',
      readTime: '5 menit',
      category: 'Tips & Tricks',
      image: '🚗',
      featured: true
    },
    {
      id: '2',
      title: 'Panduan Lengkap Ceramic Coating untuk Pemula',
      excerpt: 'Semua yang perlu Anda ketahui tentang ceramic coating, dari persiapan hingga perawatan setelahnya.',
      content: '',
      author: 'Master Detailer',
      date: '3 Feb 2026',
      readTime: '8 menit',
      category: 'Detailing',
      image: '✨',
      featured: true
    },
    {
      id: '3',
      title: 'Mengapa Cuci Mobil Rutin Penting untuk Kendaraan Anda',
      excerpt: 'Ketahui manfaat mencuci mobil secara rutin dan bagaimana hal ini dapat memperpanjang umur kendaraan.',
      content: '',
      author: 'Tim IA Garage',
      date: '1 Feb 2026',
      readTime: '4 menit',
      category: 'Carwash',
      image: '🧽',
      featured: false
    },
    {
      id: '4',
      title: 'Cara Memilih Produk Perawatan Mobil yang Tepat',
      excerpt: 'Guide lengkap untuk memilih shampoo, wax, dan produk perawatan mobil sesuai kebutuhan.',
      content: '',
      author: 'Product Specialist',
      date: '28 Jan 2026',
      readTime: '6 menit',
      category: 'Produk',
      image: '🧴',
      featured: false
    },
    {
      id: '5',
      title: 'Interior Detailing: Langkah demi Langkah',
      excerpt: 'Tutorial lengkap membersihkan interior mobil seperti profesional dengan hasil maksimal.',
      content: '',
      author: 'Master Detailer',
      date: '25 Jan 2026',
      readTime: '10 menit',
      category: 'Detailing',
      image: '🪑',
      featured: false
    },
    {
      id: '6',
      title: 'Franchise Carwash: Peluang Bisnis Menjanjikan',
      excerpt: 'Pelajari mengapa bisnis franchise carwash menjadi pilihan investasi yang menguntungkan.',
      content: '',
      author: 'Business Team',
      date: '20 Jan 2026',
      readTime: '7 menit',
      category: 'Bisnis',
      image: '💼',
      featured: false
    },
  ]

  const categories = Array.from(new Set(blogPosts.map(p => p.category)))
  
  const filteredPosts = blogPosts.filter(post => {
    const matchesCategory = !selectedCategory || post.category === selectedCategory
    const matchesSearch = !searchQuery || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const featuredPosts = blogPosts.filter(p => p.featured)
  const regularPosts = filteredPosts.filter(p => !p.featured || selectedCategory || searchQuery)

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.base }}>
      {/* Hero Section */}
      <section className="py-20" style={{ backgroundColor: colors.accent }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-4">
            <span 
              className="px-4 py-1.5 rounded-full text-sm font-semibold"
              style={{ backgroundColor: 'rgba(255,251,219,0.2)', color: colors.white }}
            >
              Blog & Artikel
            </span>
          </div>
          <h1 
            className="text-4xl md:text-5xl font-bold mb-4"
            style={{ color: colors.white }}
          >
            Tips & Insights Perawatan Mobil
          </h1>
          <p 
            className="text-lg md:text-xl max-w-2xl mb-8"
            style={{ color: 'rgba(255,251,219,0.85)' }}
          >
            Temukan tips, tutorial, dan insight terbaru seputar carwash, detailing, dan perawatan kendaraan dari para ahli IA Garage.
          </p>
          
          {/* Search Bar */}
          <div className="max-w-xl">
            <div 
              className="flex items-center gap-3 px-5 py-3.5 rounded-xl"
              style={{ backgroundColor: colors.white }}
            >
              <Search size={20} style={{ color: colors.textLight }} />
              <input
                type="text"
                placeholder="Cari artikel..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent outline-none"
                style={{ color: colors.textPrimary }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Posts - Only show when no filter/search */}
      {!selectedCategory && !searchQuery && (
        <section className="max-w-6xl mx-auto px-6 py-16">
          <h2 
            className="text-2xl md:text-3xl font-bold mb-8"
            style={{ color: colors.text }}
          >
            Artikel Pilihan
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {featuredPosts.map(post => (
              <div 
                key={post.id}
                className="group rounded-2xl overflow-hidden cursor-pointer transition-all hover:shadow-xl"
                style={{ 
                  backgroundColor: colors.white,
                  border: '1px solid rgba(46,64,87,0.1)',
                  boxShadow: '0 4px 20px rgba(46,64,87,0.08)'
                }}
              >
                {/* Image Placeholder */}
                <div 
                  className="h-48 flex items-center justify-center text-6xl"
                  style={{ backgroundColor: 'rgba(46,64,87,0.08)' }}
                >
                  {post.image}
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <span 
                      className="px-3 py-1 rounded-full text-xs font-semibold"
                      style={{ backgroundColor: 'rgba(46,64,87,0.1)', color: colors.accent }}
                    >
                      {post.category}
                    </span>
                    <span 
                      className="px-3 py-1 rounded-full text-xs font-semibold"
                      style={{ backgroundColor: colors.accent, color: colors.white }}
                    >
                      Featured
                    </span>
                  </div>
                  <h3 
                    className="text-xl font-bold mb-2 group-hover:underline"
                    style={{ color: colors.text }}
                  >
                    {post.title}
                  </h3>
                  <p 
                    className="mb-4 line-clamp-2"
                    style={{ color: colors.textPrimary }}
                  >
                    {post.excerpt}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm" style={{ color: colors.textLight }}>
                      <span className="flex items-center gap-1">
                        <Calendar size={14} />
                        {post.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {post.readTime}
                      </span>
                    </div>
                    <ArrowRight 
                      size={20} 
                      className="transition-transform group-hover:translate-x-1"
                      style={{ color: colors.accent }} 
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Main Content */}
      <section className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Blog Posts */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-8">
              <h2 
                className="text-2xl md:text-3xl font-bold"
                style={{ color: colors.text }}
              >
                {selectedCategory ? selectedCategory : 'Semua Artikel'}
              </h2>
              <span style={{ color: colors.textLight }}>
                {regularPosts.length} artikel
              </span>
            </div>

            {/* Category Pills - Mobile */}
            <div className="flex flex-wrap gap-2 mb-8 lg:hidden">
              <button
                onClick={() => setSelectedCategory(null)}
                className="px-4 py-2 rounded-full text-sm font-semibold transition-all"
                style={{
                  backgroundColor: !selectedCategory ? colors.accent : 'transparent',
                  color: !selectedCategory ? colors.white : colors.textPrimary,
                  border: `2px solid ${!selectedCategory ? colors.accent : 'rgba(46,64,87,0.2)'}`,
                }}
              >
                Semua
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className="px-4 py-2 rounded-full text-sm font-semibold transition-all"
                  style={{
                    backgroundColor: selectedCategory === cat ? colors.accent : 'transparent',
                    color: selectedCategory === cat ? colors.white : colors.textPrimary,
                    border: `2px solid ${selectedCategory === cat ? colors.accent : 'rgba(46,64,87,0.2)'}`,
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Posts List */}
            <div className="space-y-6">
              {regularPosts.map(post => (
                <article 
                  key={post.id}
                  className="group flex gap-5 p-5 rounded-2xl cursor-pointer transition-all hover:shadow-lg"
                  style={{ 
                    backgroundColor: colors.white,
                    border: '1px solid rgba(46,64,87,0.1)',
                    boxShadow: '0 2px 10px rgba(46,64,87,0.05)'
                  }}
                >
                  {/* Thumbnail */}
                  <div 
                    className="hidden sm:flex w-24 h-24 rounded-xl items-center justify-center text-4xl flex-shrink-0"
                    style={{ backgroundColor: 'rgba(46,64,87,0.08)' }}
                  >
                    {post.image}
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span 
                        className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                        style={{ backgroundColor: 'rgba(46,64,87,0.1)', color: colors.accent }}
                      >
                        {post.category}
                      </span>
                    </div>
                    <h3 
                      className="font-bold mb-1 group-hover:underline line-clamp-1"
                      style={{ color: colors.text }}
                    >
                      {post.title}
                    </h3>
                    <p 
                      className="text-sm mb-3 line-clamp-2"
                      style={{ color: colors.textPrimary }}
                    >
                      {post.excerpt}
                    </p>
                    <div className="flex items-center gap-4 text-xs" style={{ color: colors.textLight }}>
                      <span className="flex items-center gap-1">
                        <User size={12} />
                        {post.author}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        {post.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {post.readTime}
                      </span>
                    </div>
                  </div>

                  {/* Arrow */}
                  <div className="hidden sm:flex items-center">
                    <ChevronRight 
                      size={24} 
                      className="transition-transform group-hover:translate-x-1"
                      style={{ color: colors.accent }} 
                    />
                  </div>
                </article>
              ))}
            </div>

            {regularPosts.length === 0 && (
              <div 
                className="text-center py-12 rounded-2xl"
                style={{ backgroundColor: 'rgba(46,64,87,0.05)' }}
              >
                <p className="text-4xl mb-4">📝</p>
                <p style={{ color: colors.textPrimary }}>Tidak ada artikel ditemukan</p>
                <button
                  onClick={() => { setSelectedCategory(null); setSearchQuery(''); }}
                  className="mt-4 px-6 py-2 rounded-full font-semibold transition-all"
                  style={{ 
                    backgroundColor: colors.accent,
                    color: colors.white
                  }}
                >
                  Lihat Semua Artikel
                </button>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="lg:w-80 space-y-8">
            {/* Categories - Desktop */}
            <div 
              className="hidden lg:block p-6 rounded-2xl"
              style={{ 
                backgroundColor: colors.white,
                border: '1px solid rgba(46,64,87,0.1)',
                boxShadow: '0 2px 10px rgba(46,64,87,0.05)'
              }}
            >
              <h3 
                className="font-bold mb-4 flex items-center gap-2"
                style={{ color: colors.text }}
              >
                <Tag size={18} style={{ color: colors.accent }} />
                Kategori
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="w-full text-left px-4 py-2.5 rounded-xl font-medium transition-all"
                  style={{
                    backgroundColor: !selectedCategory ? 'rgba(46,64,87,0.1)' : 'transparent',
                    color: !selectedCategory ? colors.accent : colors.textPrimary,
                  }}
                >
                  Semua Artikel
                </button>
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className="w-full text-left px-4 py-2.5 rounded-xl font-medium transition-all"
                    style={{
                      backgroundColor: selectedCategory === cat ? 'rgba(46,64,87,0.1)' : 'transparent',
                      color: selectedCategory === cat ? colors.accent : colors.textPrimary,
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Popular Tags */}
            <div 
              className="p-6 rounded-2xl"
              style={{ 
                backgroundColor: colors.white,
                border: '1px solid rgba(46,64,87,0.1)',
                boxShadow: '0 2px 10px rgba(46,64,87,0.05)'
              }}
            >
              <h3 
                className="font-bold mb-4"
                style={{ color: colors.text }}
              >
                Tag Populer
              </h3>
              <div className="flex flex-wrap gap-2">
                {['Cuci Mobil', 'Detailing', 'Ceramic Coating', 'Interior', 'Waxing', 'Tips', 'Tutorial', 'Bisnis'].map(tag => (
                  <span 
                    key={tag}
                    className="px-3 py-1.5 rounded-full text-sm cursor-pointer transition-all hover:shadow-md"
                    style={{ 
                      backgroundColor: 'rgba(46,64,87,0.08)',
                      color: colors.textPrimary
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* CTA Card */}
            <div 
              className="p-6 rounded-2xl"
              style={{ backgroundColor: colors.accent }}
            >
              <h3 
                className="font-bold mb-2"
                style={{ color: colors.white }}
              >
                Butuh Layanan Profesional?
              </h3>
              <p 
                className="text-sm mb-4"
                style={{ color: 'rgba(255,251,219,0.85)' }}
              >
                Kunjungi outlet IA Garage terdekat atau booking online sekarang.
              </p>
              <button
                className="w-full py-3 rounded-xl font-semibold transition-all hover:shadow-lg flex items-center justify-center gap-2"
                style={{ 
                  backgroundColor: colors.white,
                  color: colors.accent
                }}
              >
                Booking Sekarang
                <ArrowRight size={18} />
              </button>
            </div>

            {/* Newsletter */}
            <div 
              className="p-6 rounded-2xl"
              style={{ 
                backgroundColor: colors.white,
                border: '1px solid rgba(46,64,87,0.1)',
                boxShadow: '0 2px 10px rgba(46,64,87,0.05)'
              }}
            >
              <h3 
                className="font-bold mb-2"
                style={{ color: colors.text }}
              >
                📬 Newsletter
              </h3>
              <p 
                className="text-sm mb-4"
                style={{ color: colors.textPrimary }}
              >
                Dapatkan tips & promo terbaru langsung ke inbox Anda.
              </p>
              <input
                type="email"
                placeholder="Email Anda"
                className="w-full px-4 py-3 rounded-xl mb-3 outline-none transition-all"
                style={{ 
                  backgroundColor: 'rgba(46,64,87,0.05)',
                  border: '1px solid rgba(46,64,87,0.1)',
                  color: colors.textPrimary
                }}
              />
              <button
                className="w-full py-3 rounded-xl font-semibold transition-all"
                style={{ 
                  backgroundColor: colors.accent,
                  color: colors.white
                }}
              >
                Berlangganan
              </button>
            </div>
          </aside>
        </div>
      </section>

      {/* CTA Section */}
      <section 
        className="py-16"
        style={{ backgroundColor: 'rgba(46,64,87,0.05)' }}
      >
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 
            className="text-3xl md:text-4xl font-bold mb-4"
            style={{ color: colors.text }}
          >
            Punya Pertanyaan?
          </h2>
          <p 
            className="mb-8"
            style={{ color: colors.textPrimary }}
          >
            Tim ahli kami siap membantu menjawab pertanyaan seputar perawatan mobil Anda
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button 
              className="px-8 py-3.5 rounded-xl font-semibold transition-all hover:shadow-lg"
              style={{ 
                backgroundColor: colors.accent,
                color: colors.white
              }}
            >
              Hubungi Kami
            </button>
            <button 
              className="px-8 py-3.5 rounded-xl font-semibold transition-all"
              style={{ 
                backgroundColor: colors.white,
                color: colors.accent,
                border: '1px solid rgba(46,64,87,0.15)'
              }}
            >
              Lihat FAQ
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Blog
