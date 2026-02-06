import React, { useState, useMemo } from 'react'
import { Star, ShoppingCart, Truck, Search, X, TrendingUp, Filter, ChevronDown, Package } from 'lucide-react'

// Color Palette FINAL
const colors = {
  base: '#FFFBDB',              // Off-white hangat - 60-70%
  text: '#000000',              // Heading - 20-25%
  textPrimary: 'rgba(0,0,0,0.85)', // Body text
  textLight: 'rgba(0,0,0,0.6)',    // Text sekunder
  accent: '#2E4057',            // CTA & interaction - 5-10%
  white: '#FFFFFF',             // Utility only
}

interface Product {
  id: string
  name: string
  category: string
  price: string
  rating: number
  reviews: number
  image: string
  description: string
  features: string[]
  inStock: boolean
}

const Product = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high' | 'rating'>('featured')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [showSortMenu, setShowSortMenu] = useState(false)

  const products: Product[] = [
    {
      id: '1',
      name: 'Premium Car Shampoo',
      category: 'Shampoo',
      price: 'Rp 45.000',
      rating: 4.8,
      reviews: 156,
      image: 'https://images.unsplash.com/photo-1584622181563-430f63602d4b?auto=format&fit=crop&w=400&q=60',
      description: 'Shampo premium untuk membersihkan mobil tanpa merusak cat',
      features: ['pH Neutral', 'Eco-Friendly', 'Mengkilap sempurna', 'Aroma menyegarkan'],
      inStock: true,
    },
    {
      id: '2',
      name: 'Nano Ceramic Coating',
      category: 'Coating',
      price: 'Rp 189.000',
      rating: 4.9,
      reviews: 89,
      image: 'https://images.unsplash.com/photo-1595430810224-cf0b46f5d739?auto=format&fit=crop&w=400&q=60',
      description: 'Perlindungan jangka panjang dengan teknologi nano ceramic',
      features: ['Proteksi 6-12 bulan', 'Tahan cuaca ekstrem', 'Mudah dibersihkan', 'Kilau maksimal'],
      inStock: true,
    },
    {
      id: '3',
      name: 'Interior Detailing Kit',
      category: 'Detailing',
      price: 'Rp 120.000',
      rating: 4.7,
      reviews: 124,
      image: 'https://images.unsplash.com/photo-1585099390099-1ccc54f0f29a?auto=format&fit=crop&w=400&q=60',
      description: 'Paket lengkap untuk perawatan interior kendaraan',
      features: ['Vacuum semua tipe', 'Pembersih dashboard', 'Pengharum ruangan', 'Perlindungan UV'],
      inStock: true,
    },
    {
      id: '4',
      name: 'Polish & Wax Combo',
      category: 'Wax',
      price: 'Rp 85.000',
      rating: 4.6,
      reviews: 98,
      image: 'https://images.unsplash.com/photo-1601584942197-04bbb2b033b7?auto=format&fit=crop&w=400&q=60',
      description: 'Kombinasi polish dan wax untuk hasil maksimal',
      features: ['Menghilangkan baret', 'Proteksi 3 bulan', 'Mudah aplikasi', 'Kilau tahan lama'],
      inStock: true,
    },
    {
      id: '5',
      name: 'Tire Shine Pro',
      category: 'Accessories',
      price: 'Rp 32.000',
      rating: 4.5,
      reviews: 76,
      image: 'https://images.unsplash.com/photo-1553882900-f2b06423ff66?auto=format&fit=crop&w=400&q=60',
      description: 'Produk premium untuk mengkilap ban kendaraan',
      features: ['Kilau bertahan lama', 'Proteksi UV', 'Aroma fresh', 'Aman untuk ban'],
      inStock: true,
    },
    {
      id: '6',
      name: 'Microfiber Cloth Set',
      category: 'Tools',
      price: 'Rp 55.000',
      rating: 4.8,
      reviews: 142,
      image: 'https://images.unsplash.com/photo-1577720643272-265ccc440810?auto=format&fit=crop&w=400&q=60',
      description: 'Set 5 kain microfiber berkualitas tinggi untuk detailing',
      features: ['Tidak meninggalkan jejak', 'Lembut & aman', 'Mudah dibersihkan', 'Tahan lama'],
      inStock: true,
    },
    {
      id: '7',
      name: 'Glass Cleaner',
      category: 'Cleaner',
      price: 'Rp 28.000',
      rating: 4.7,
      reviews: 64,
      image: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=400&q=60',
      description: 'Pembersih kaca mobil yang transparan sempurna',
      features: ['Hasil bening maksimal', 'Tidak meninggalkan goresan', 'Pengering cepat', 'Anti embun'],
      inStock: true,
    },
    {
      id: '8',
      name: 'Wheel Cleaning Brush',
      category: 'Tools',
      price: 'Rp 40.000',
      rating: 4.6,
      reviews: 52,
      image: 'https://images.unsplash.com/photo-1587872657689-d0fcd2b3b5d9?auto=format&fit=crop&w=400&q=60',
      description: 'Sikat khusus untuk membersihkan velg dan ban',
      features: ['Bulu lembut namun kuat', 'Handle ergonomis', 'Tidak baret velg', 'Mudah dirawat'],
      inStock: false,
    },
  ]

  const categories = Array.from(new Set(products.map(p => p.category)))
  
  const filteredProducts = useMemo(() => {
    let filtered = products
    
    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter(p => p.category === selectedCategory)
    }
    
    // Filter by search
    if (searchQuery) {
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }
    
    // Sort products
    switch (sortBy) {
      case 'price-low':
        filtered = [...filtered].sort((a, b) => {
          const priceA = parseInt(a.price.replace(/\D/g, ''))
          const priceB = parseInt(b.price.replace(/\D/g, ''))
          return priceA - priceB
        })
        break
      case 'price-high':
        filtered = [...filtered].sort((a, b) => {
          const priceA = parseInt(a.price.replace(/\D/g, ''))
          const priceB = parseInt(b.price.replace(/\D/g, ''))
          return priceB - priceA
        })
        break
      case 'rating':
        filtered = [...filtered].sort((a, b) => b.rating - a.rating)
        break
      default:
        break
    }
    
    return filtered
  }, [products, selectedCategory, searchQuery, sortBy])

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.base }}>
      {/* Hero Section */}
      <section 
        className="py-16"
        style={{ backgroundColor: colors.accent }}
      >
        <div className="max-w-6xl mx-auto px-6">
          <h1 
            className="text-4xl md:text-5xl font-bold mb-4"
            style={{ color: colors.white }}
          >
            Produk & Perlengkapan
          </h1>
          <p 
            className="text-lg max-w-2xl"
            style={{ color: 'rgba(255,255,255,0.85)' }}
          >
            Koleksi lengkap produk carwash berkualitas tinggi untuk perawatan kendaraan sempurna
          </p>
        </div>
      </section>

      {/* Products Section */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        {/* Search and Filter Bar */}
        <div className="mb-8 space-y-4">
          {/* Search Bar */}
          <div className="relative max-w-2xl">
            <Search 
              className="absolute left-4 top-1/2 -translate-y-1/2" 
              size={20} 
              style={{ color: colors.textLight }}
            />
            <input
              type="text"
              placeholder="Cari produk berdasarkan nama, kategori, atau deskripsi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-12 py-4 rounded-2xl text-base transition-all focus:outline-none focus:ring-2"
              style={{
                backgroundColor: colors.white,
                border: '2px solid rgba(46,64,87,0.15)',
                color: colors.text,
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 hover:bg-gray-100 rounded-full p-1 transition-colors"
              >
                <X size={18} style={{ color: colors.textLight }} />
              </button>
            )}
          </div>
          
          {/* Filter and Sort Row */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Filter size={18} style={{ color: colors.textLight }} />
              <span className="text-sm font-medium" style={{ color: colors.textLight }}>
                {filteredProducts.length} produk ditemukan
              </span>
            </div>
            
            {/* Sort Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowSortMenu(!showSortMenu)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all"
                style={{
                  backgroundColor: colors.white,
                  border: '2px solid rgba(46,64,87,0.15)',
                  color: colors.text,
                }}
              >
                <TrendingUp size={18} />
                <span>
                  {sortBy === 'featured' && 'Unggulan'}
                  {sortBy === 'price-low' && 'Harga: Rendah ke Tinggi'}
                  {sortBy === 'price-high' && 'Harga: Tinggi ke Rendah'}
                  {sortBy === 'rating' && 'Rating Tertinggi'}
                </span>
                <ChevronDown size={18} />
              </button>
              
              {showSortMenu && (
                <div 
                  className="absolute right-0 mt-2 w-56 rounded-xl overflow-hidden shadow-lg z-10"
                  style={{ backgroundColor: colors.white, border: '1px solid rgba(46,64,87,0.1)' }}
                >
                  {[
                    { value: 'featured' as const, label: 'Unggulan' },
                    { value: 'price-low' as const, label: 'Harga: Rendah ke Tinggi' },
                    { value: 'price-high' as const, label: 'Harga: Tinggi ke Rendah' },
                    { value: 'rating' as const, label: 'Rating Tertinggi' },
                  ].map(option => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setSortBy(option.value)
                        setShowSortMenu(false)
                      }}
                      className="w-full text-left px-4 py-3 transition-colors hover:bg-gray-50"
                      style={{
                        backgroundColor: sortBy === option.value ? 'rgba(46,64,87,0.05)' : 'transparent',
                        color: sortBy === option.value ? colors.accent : colors.text,
                        fontWeight: sortBy === option.value ? 600 : 400,
                      }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-10 flex flex-wrap gap-3">
          <button
            onClick={() => setSelectedCategory(null)}
            className="px-6 py-2.5 rounded-full font-medium transition-all"
            style={{
              backgroundColor: selectedCategory === null ? colors.accent : colors.white,
              color: selectedCategory === null ? colors.white : colors.text,
              border: selectedCategory === null ? 'none' : `2px solid ${colors.accent}`,
            }}
          >
            Semua Produk
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className="px-6 py-2.5 rounded-full font-medium transition-all"
              style={{
                backgroundColor: selectedCategory === cat ? colors.accent : colors.white,
                color: selectedCategory === cat ? colors.white : colors.text,
                border: selectedCategory === cat ? 'none' : `2px solid ${colors.accent}`,
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="text-center py-20">
            <div 
              className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center"
              style={{ backgroundColor: 'rgba(46,64,87,0.1)' }}
            >
              <Package size={40} style={{ color: colors.textLight }} />
            </div>
            <h3 className="text-xl font-bold mb-2" style={{ color: colors.text }}>
              Produk Tidak Ditemukan
            </h3>
            <p className="mb-6" style={{ color: colors.textLight }}>
              Coba ubah filter atau kata kunci pencarian Anda
            </p>
            <button
              onClick={() => {
                setSearchQuery('')
                setSelectedCategory(null)
              }}
              className="px-6 py-2.5 rounded-xl font-medium transition-all"
              style={{
                backgroundColor: colors.accent,
                color: colors.white,
              }}
            >
              Reset Filter
            </button>
          </div>
        )}

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map(product => (
            <div
              key={product.id}
              className="rounded-2xl overflow-hidden flex flex-col transition-all duration-300"
              style={{
                backgroundColor: colors.white,
                border: '1px solid rgba(46,64,87,0.12)',
                boxShadow: hoveredProduct === product.id 
                  ? '0 8px 24px -8px rgba(46,64,87,0.2)' 
                  : '0 2px 8px -2px rgba(46,64,87,0.08)',
                transform: hoveredProduct === product.id ? 'translateY(-4px)' : 'translateY(0)',
              }}
              onMouseEnter={() => setHoveredProduct(product.id)}
              onMouseLeave={() => setHoveredProduct(null)}
            >
              {/* Product Image */}
              <div className="relative h-48 overflow-hidden" style={{ backgroundColor: 'rgba(46,64,87,0.05)' }}>
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-300"
                  style={{ transform: hoveredProduct === product.id ? 'scale(1.05)' : 'scale(1)' }}
                />
                {!product.inStock && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span 
                      className="px-4 py-2 rounded-lg font-bold"
                      style={{ backgroundColor: '#DC2626', color: colors.white }}
                    >
                      Stok Habis
                    </span>
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="p-5 flex-grow flex flex-col">
                <span 
                  className="text-xs font-semibold uppercase mb-2"
                  style={{ color: colors.accent }}
                >
                  {product.category}
                </span>

                <h3 
                  className="text-lg font-bold mb-2 line-clamp-2"
                  style={{ color: colors.text }}
                >
                  {product.name}
                </h3>

                <p 
                  className="text-sm mb-3 line-clamp-2"
                  style={{ color: colors.textLight }}
                >
                  {product.description}
                </p>

                {/* Rating */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        className={i < Math.floor(product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                      />
                    ))}
                  </div>
                  <span className="text-xs" style={{ color: colors.textLight }}>
                    {product.rating} ({product.reviews} reviews)
                  </span>
                </div>

                {/* Price */}
                <div className="mb-4">
                  <p className="text-2xl font-bold" style={{ color: colors.accent }}>{product.price}</p>
                </div>

                {/* Features */}
                <div className="mb-4 space-y-1">
                  {product.features.slice(0, 2).map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs" style={{ color: colors.textPrimary }}>
                      <span style={{ color: colors.accent }}>✓</span>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 mt-auto">
                  <button
                    onClick={() => setSelectedProduct(product)}
                    className="flex-1 py-2.5 rounded-xl font-medium transition-all"
                    style={{
                      backgroundColor: 'transparent',
                      border: `2px solid ${colors.accent}`,
                      color: colors.accent,
                    }}
                  >
                    Detail
                  </button>
                  <button
                    disabled={!product.inStock}
                    className="flex-1 py-2.5 rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
                    style={{
                      backgroundColor: product.inStock ? colors.accent : 'rgba(46,64,87,0.3)',
                      color: colors.white,
                      cursor: product.inStock ? 'pointer' : 'not-allowed',
                    }}
                  >
                    <ShoppingCart size={16} />
                    {product.inStock ? 'Beli' : 'Habis'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
          onClick={() => setSelectedProduct(null)}
        >
          <div 
            className="max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-3xl"
            style={{ backgroundColor: colors.base }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between p-6" style={{ backgroundColor: colors.base, borderBottom: '1px solid rgba(46,64,87,0.1)' }}>
              <h2 className="text-2xl font-bold" style={{ color: colors.text }}>
                Detail Produk
              </h2>
              <button
                onClick={() => setSelectedProduct(null)}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X size={24} style={{ color: colors.text }} />
              </button>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8 p-6">
              {/* Product Image */}
              <div>
                <div className="rounded-2xl overflow-hidden mb-4" style={{ backgroundColor: 'rgba(46,64,87,0.05)' }}>
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    className="w-full h-96 object-cover"
                  />
                </div>
                {!selectedProduct.inStock && (
                  <div 
                    className="text-center py-3 rounded-xl font-bold"
                    style={{ backgroundColor: '#FEE2E2', color: '#DC2626' }}
                  >
                    Stok Habis
                  </div>
                )}
              </div>
              
              {/* Product Info */}
              <div>
                <span 
                  className="inline-block text-xs font-semibold uppercase px-3 py-1 rounded-full mb-3"
                  style={{ backgroundColor: 'rgba(46,64,87,0.1)', color: colors.accent }}
                >
                  {selectedProduct.category}
                </span>
                
                <h2 className="text-3xl font-bold mb-3" style={{ color: colors.text }}>
                  {selectedProduct.name}
                </h2>
                
                {/* Rating */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={18}
                        className={i < Math.floor(selectedProduct.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-medium" style={{ color: colors.textLight }}>
                    {selectedProduct.rating} ({selectedProduct.reviews} reviews)
                  </span>
                </div>
                
                <p className="text-4xl font-bold mb-6" style={{ color: colors.accent }}>
                  {selectedProduct.price}
                </p>
                
                <p className="mb-6" style={{ color: colors.textPrimary }}>
                  {selectedProduct.description}
                </p>
                
                {/* Features */}
                <div className="mb-6">
                  <h3 className="font-bold mb-3" style={{ color: colors.text }}>Fitur & Keunggulan:</h3>
                  <div className="space-y-2">
                    {selectedProduct.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <div 
                          className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: 'rgba(46,64,87,0.1)' }}
                        >
                          <span style={{ color: colors.accent }}>✓</span>
                        </div>
                        <span style={{ color: colors.textPrimary }}>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Add to Cart */}
                <button
                  disabled={!selectedProduct.inStock}
                  className="w-full py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-3"
                  style={{
                    backgroundColor: selectedProduct.inStock ? colors.accent : 'rgba(46,64,87,0.3)',
                    color: colors.white,
                    cursor: selectedProduct.inStock ? 'pointer' : 'not-allowed',
                  }}
                >
                  <ShoppingCart size={22} />
                  {selectedProduct.inStock ? 'Tambahkan ke Keranjang' : 'Stok Habis'}
                </button>
                
                {/* Free Shipping Info */}
                <div 
                  className="mt-4 p-4 rounded-xl flex items-center gap-3"
                  style={{ backgroundColor: 'rgba(46,64,87,0.05)' }}
                >
                  <Truck size={20} style={{ color: colors.accent }} />
                  <span className="text-sm" style={{ color: colors.textPrimary }}>
                    Gratis ongkir untuk pembelian minimal Rp 100.000
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Why Our Products Section */}
      <section className="py-16" style={{ backgroundColor: colors.base }}>
        <div className="max-w-6xl mx-auto px-6">
          <h2 
            className="text-3xl md:text-4xl font-bold mb-10 text-center"
            style={{ color: colors.text }}
          >
            Mengapa Pilih Produk Kami?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div 
              className="text-center p-6 rounded-2xl"
              style={{ backgroundColor: colors.white }}
            >
              <div className="text-4xl mb-4">🏆</div>
              <h3 className="text-xl font-bold mb-2" style={{ color: colors.text }}>Kualitas Premium</h3>
              <p style={{ color: colors.textPrimary }}>Semua produk dipilih dan teruji untuk hasil terbaik</p>
            </div>
            <div 
              className="text-center p-6 rounded-2xl"
              style={{ backgroundColor: colors.white }}
            >
              <div className="text-4xl mb-4">💰</div>
              <h3 className="text-xl font-bold mb-2" style={{ color: colors.text }}>Harga Kompetitif</h3>
              <p style={{ color: colors.textPrimary }}>Dapatkan harga terbaik dengan kualitas terjamin</p>
            </div>
            <div 
              className="text-center p-6 rounded-2xl"
              style={{ backgroundColor: colors.white }}
            >
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-bold mb-2" style={{ color: colors.text }}>Pengiriman Cepat</h3>
              <p style={{ color: colors.textPrimary }}>Gratis ongkir untuk pembelian tertentu di area Jawa</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section 
        className="py-16"
        style={{ backgroundColor: 'rgba(46,64,87,0.08)' }}
      >
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 
            className="text-3xl md:text-4xl font-bold mb-4"
            style={{ color: colors.text }}
          >
            Butuh Konsultasi Produk?
          </h2>
          <p className="mb-8" style={{ color: colors.textPrimary }}>
            Tim ahli kami siap membantu Anda memilih produk yang tepat sesuai kebutuhan
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button 
              className="px-8 py-3 rounded-xl font-semibold transition-all hover:shadow-lg"
              style={{ 
                backgroundColor: colors.accent,
                color: colors.white
              }}
            >
              Hubungi Sales
            </button>
            <button 
              className="px-8 py-3 rounded-xl font-semibold transition-all hover:shadow-lg"
              style={{ 
                backgroundColor: colors.white,
                color: colors.accent,
                border: `2px solid ${colors.accent}`
              }}
            >
              Lihat Katalog
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Product
