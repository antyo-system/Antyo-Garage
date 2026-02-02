import React, { useState } from 'react'
import BeforeAfterSlider from '../components/BeforeAfterSlider'
import { Calendar, User, Eye, Share2 } from 'lucide-react'

interface BlogArticle {
  id: string
  title: string
  excerpt: string
  content: string
  author: string
  date: string
  category: string
  readTime: string
  image: string
  featured: boolean
}

interface GalleryItem {
  id: string
  title: string
  service: string
  before: string
  after: string
  description: string
  date: string
}

const BLOG_DATA: BlogArticle[] = [
  {
    id: 'blog-1',
    title: '5 Tips Merawat Mobil Anda Agar Tahan Lama',
    excerpt: 'Perawatan rutin mobil adalah kunci untuk menjaga umur kendaraan Anda. Pelajari tips-tips penting dari para ahli kami.',
    content: 'Merawat mobil dengan baik bukan hanya tentang menjaga penampilan, tetapi juga investasi jangka panjang. Dari pembersihan rutin hingga perawatan detail, setiap langkah penting untuk memperpanjang umur kendaraan Anda. Tim kami telah mengidentifikasi 5 tips terpenting yang harus Anda ketahui untuk menjaga mobilmu tetap prima.',
    author: 'Ahmad Ridho',
    date: '2026-01-28',
    category: 'Tips & Trik',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1617814075556-3c7c8cfd81c9?auto=format&fit=crop&w=800&q=60',
    featured: true,
  },
  {
    id: 'blog-2',
    title: 'Perbedaan Antara Wash, Wax, dan Coating untuk Mobil',
    excerpt: 'Ketahui perbedaan detail antara tiga metode perlindungan mobil yang paling populer dan mana yang terbaik untuk Anda.',
    content: 'Banyak pemilik mobil bingung tentang perbedaan antara wash, wax, dan coating. Setiap metode memiliki keunggulan dan kekurangannya masing-masing. Coating modern menawarkan perlindungan lebih lama dan lebih efektif, sementara wax memberikan hasil mengkilap yang instan. Mari kita bahas lebih detail tentang masing-masing teknik.',
    author: 'Siti Nurhaliza',
    date: '2026-01-25',
    category: 'Pendidikan',
    readTime: '7 min read',
    image: 'https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=800&q=60',
    featured: true,
  },
  {
    id: 'blog-3',
    title: 'Mengenal Teknologi Detailing Terbaru di IA Garage',
    excerpt: 'Kami menggunakan teknologi terdepan untuk memberikan hasil detailing terbaik. Cari tahu apa saja peralatan canggih yang kami gunakan.',
    content: 'Teknologi detailing terus berkembang setiap tahunnya. Di IA Garage, kami berinvestasi dalam peralatan dan produk terbaru untuk memastikan hasil terbaik. Dari steam cleaner hingga nano-coating technology, semua dirancang untuk memberikan pengalaman terbaik kepada pelanggan kami.',
    author: 'Budi Santoso',
    date: '2026-01-22',
    category: 'Teknologi',
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?auto=format&fit=crop&w=800&q=60',
    featured: false,
  },
  {
    id: 'blog-4',
    title: 'Tren Perawatan Interior Mobil Tahun 2026',
    excerpt: 'Interior mobil yang bersih dan terawat meningkatkan kenyamanan berkendara. Pelajari tren terbaru dalam perawatan interior.',
    content: 'Perawatan interior mobil semakin penting di era modern ini. Banyak pemilik mobil menyadari bahwa interior yang bersih dan wangi bisa meningkatkan pengalaman berkendara. Kami menawarkan berbagai opsi perawatan interior mulai dari steam cleaning hingga penggunaan aromatherapy profesional.',
    author: 'Dewi Lestari',
    date: '2026-01-20',
    category: 'Tren',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1547045662-4b61da4f6fdd?auto=format&fit=crop&w=800&q=60',
    featured: false,
  },
]

const GALLERY_DATA: GalleryItem[] = [
  {
    id: '1',
    title: 'Honda Civic - Basic Wash',
    service: 'Basic Wash',
    before: 'Sebelum Cuci',
    after: 'Sesudah Cuci',
    description: 'Mobil yang kotor terlihat mengkilap setelah perawatan basic wash kami. Hasil cuci yang sempurna dengan tim profesional.',
    date: '2026-01-28',
  },
  {
    id: '2',
    title: 'Toyota Avanza - Premium Wash',
    service: 'Premium Wash',
    before: 'Sebelum Premium Wash',
    after: 'Sesudah Premium Wash',
    description: 'Terlihat perbedaan signifikan setelah treatment premium dengan waxing dan coating berkualitas tinggi.',
    date: '2026-01-25',
  },
  {
    id: '3',
    title: 'Daihatsu Xenia - Detailing',
    service: 'Detailing',
    before: 'Sebelum Detailing',
    after: 'Sesudah Detailing',
    description: 'Mobil terlihat seperti baru dengan perawatan detailing profesional. Pembersihan menyeluruh hingga detail terkecil.',
    date: '2026-01-22',
  },
  {
    id: '4',
    title: 'Suzuki Ertiga - Full Service',
    service: 'Full Service',
    before: 'Sebelum Full Service',
    after: 'Sesudah Full Service',
    description: 'Transformasi total dengan paket full service. Interior dan exterior mendapat perawatan maksimal dan harum yang tahan lama.',
    date: '2026-01-20',
  },
  {
    id: '5',
    title: 'Mitsubishi Pajero - Detailing',
    service: 'Detailing',
    before: 'Sebelum Detailing',
    after: 'Sesudah Detailing',
    description: 'SUV besar ini mendapat perhatian khusus dengan engine bay cleaning dan protective coating yang sempurna.',
    date: '2026-01-18',
  },
  {
    id: '6',
    title: 'Yamaha Nmax - Basic Wash',
    service: 'Basic Wash',
    before: 'Sebelum Cuci',
    after: 'Sesudah Cuci',
    description: 'Motor yang dulunya kusam kini bersinar. Hasil cuci yang rapi dan terlihat seperti baru keluar dari dealer.',
    date: '2026-01-15',
  },
]

export default function Gallery(){
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedGalleryFilter, setSelectedGalleryFilter] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'articles' | 'gallery'>('articles')

  // Blog filtering
  const categories = Array.from(new Set(BLOG_DATA.map(item => item.category)))
  const filteredBlogs = selectedCategory
    ? BLOG_DATA.filter(item => item.category === selectedCategory)
    : BLOG_DATA

  // Gallery filtering
  const services = Array.from(new Set(GALLERY_DATA.map(item => item.service)))
  const filteredGallery = selectedGalleryFilter
    ? GALLERY_DATA.filter(item => item.service === selectedGalleryFilter)
    : GALLERY_DATA

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-12">
        <div className="max-w-6xl mx-auto px-4">
          <h1 className="text-4xl font-bold mb-4">Blog & Artikel</h1>
          <p className="text-blue-100 text-lg">
            Pelajari tips, trik, dan informasi terbaru tentang perawatan kendaraan Anda
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-12">
        {/* Tab Navigation */}
        <div className="flex gap-4 mb-12 border-b border-gray-300">
          <button
            onClick={() => setActiveTab('articles')}
            className={`pb-4 px-4 font-semibold transition-all ${
              activeTab === 'articles'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Artikel & Blog
          </button>
          <button
            onClick={() => setActiveTab('gallery')}
            className={`pb-4 px-4 font-semibold transition-all ${
              activeTab === 'gallery'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Galeri Hasil Kerja
          </button>
        </div>

        {/* ARTICLES & BLOG TAB */}
        {activeTab === 'articles' && (
          <>
            {/* Featured Article */}
            {BLOG_DATA.find(b => b.featured) && (
              <div className="mb-12">
                <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
                    <div className="md:col-span-2">
                      <img
                        src={BLOG_DATA.find(b => b.featured)?.image}
                        alt="Featured"
                        className="w-full h-80 object-cover"
                      />
                    </div>
                    <div className="p-8 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <span className="bg-red-100 text-red-800 text-xs font-bold px-3 py-1 rounded-full">
                            FEATURED
                          </span>
                          <span className="bg-gray-100 text-gray-800 text-xs font-semibold px-3 py-1 rounded-full">
                            {BLOG_DATA.find(b => b.featured)?.category}
                          </span>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-3">
                          {BLOG_DATA.find(b => b.featured)?.title}
                        </h2>
                        <p className="text-gray-600 mb-4">
                          {BLOG_DATA.find(b => b.featured)?.excerpt}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 pt-4 border-t border-gray-200 text-sm text-gray-500">
                        <div className="flex items-center gap-2">
                          <User size={16} />
                          <span>{BLOG_DATA.find(b => b.featured)?.author}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar size={16} />
                          <span>
                            {new Date(BLOG_DATA.find(b => b.featured)?.date || '').toLocaleDateString('id-ID', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                        <span>📖 {BLOG_DATA.find(b => b.featured)?.readTime}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Category Filter */}
            <div className="mb-8 flex flex-wrap gap-3">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-6 py-2 rounded-full font-medium transition-all ${
                  selectedCategory === null
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:border-blue-600'
                }`}
              >
                Semua Kategori
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-6 py-2 rounded-full font-medium transition-all ${
                    selectedCategory === cat
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 border border-gray-300 hover:border-blue-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Blog Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filteredBlogs.filter(b => !b.featured).map(blog => (
                <article key={blog.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow flex flex-col">
                  <img
                    src={blog.image}
                    alt={blog.title}
                    className="w-full h-56 object-cover"
                  />
                  <div className="p-6 flex flex-col flex-grow">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full">
                        {blog.category}
                      </span>
                      <span className="text-gray-500 text-xs">📖 {blog.readTime}</span>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 mb-3 hover:text-blue-600 cursor-pointer">
                      {blog.title}
                    </h3>

                    <p className="text-gray-600 text-sm mb-4 flex-grow">
                      {blog.excerpt}
                    </p>

                    <div className="pt-4 border-t border-gray-200 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                          {blog.author.charAt(0)}
                        </div>
                        <span className="text-xs text-gray-600">{blog.author}</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(blog.date).toLocaleDateString('id-ID', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {/* GALLERY TAB */}
        {activeTab === 'gallery' && (
          <>
            {/* Gallery Header */}
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Galeri Hasil Kerja Kami</h2>
              <p className="text-gray-600">
                Lihat transformasi kendaraan dengan layanan carwash profesional kami. Geser slider untuk melihat perbedaan sebelum dan sesudah.
              </p>
            </div>

            {/* Gallery Filter Buttons */}
            <div className="mb-8 flex flex-wrap gap-3">
              <button
                onClick={() => setSelectedGalleryFilter(null)}
                className={`px-6 py-2 rounded-full font-medium transition-all ${
                  selectedGalleryFilter === null
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:border-blue-600'
                }`}
              >
                Semua Layanan
              </button>
              {services.map(service => (
                <button
                  key={service}
                  onClick={() => setSelectedGalleryFilter(service)}
                  className={`px-6 py-2 rounded-full font-medium transition-all ${
                    selectedGalleryFilter === service
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 border border-gray-300 hover:border-blue-600'
                  }`}
                >
                  {service}
                </button>
              ))}
            </div>

            {/* Gallery Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filteredGallery.map(item => (
                <div key={item.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                  {/* Before-After Slider */}
                  <div className="p-4">
                    <BeforeAfterSlider
                      before={item.before}
                      after={item.after}
                      title={item.title}
                    />
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-lg font-bold text-gray-900">{item.title}</h3>
                      <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full">
                        {item.service}
                      </span>
                    </div>

                    <p className="text-gray-600 text-sm mb-4">{item.description}</p>

                    <div className="pt-4 border-t border-gray-200">
                      <div className="text-xs text-gray-500">
                        📅 {new Date(item.date).toLocaleDateString('id-ID', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA Section */}
            <div className="mt-12 bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Tertarik dengan Hasil Kami?</h3>
              <p className="text-gray-700 mb-4">
                Biarkan kami memberikan hasil yang sama untuk kendaraan Anda. Pesan layanan kami sekarang dan rasakan perbedaannya!
              </p>
              <a
                href="/services"
                className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Pesan Sekarang
              </a>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
