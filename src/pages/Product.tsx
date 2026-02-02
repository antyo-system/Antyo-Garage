import React, { useState } from 'react'
import { Star, ShoppingCart, Truck } from 'lucide-react'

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
  const filteredProducts = selectedCategory
    ? products.filter(p => p.category === selectedCategory)
    : products

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-12">
        <div className="max-w-6xl mx-auto px-4">
          <h1 className="text-4xl font-bold mb-4">Produk & Perlengkapan</h1>
          <p className="text-blue-100 text-lg">
            Koleksi lengkap produk carwash berkualitas tinggi untuk perawatan kendaraan sempurna
          </p>
        </div>
      </section>

      {/* Products Section */}
      <section className="max-w-6xl mx-auto px-4 py-12">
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
            Semua Produk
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

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map(product => (
            <div
              key={product.id}
              className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow flex flex-col"
            >
              {/* Product Image */}
              <div className="relative h-48 overflow-hidden bg-gray-200">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover hover:scale-110 transition-transform"
                />
                {!product.inStock && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold">
                      Stok Habis
                    </span>
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="p-4 flex-grow flex flex-col">
                <span className="text-xs font-semibold text-blue-600 uppercase mb-2">
                  {product.category}
                </span>

                <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                  {product.name}
                </h3>

                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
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
                  <span className="text-xs text-gray-600">
                    {product.rating} ({product.reviews} reviews)
                  </span>
                </div>

                {/* Price */}
                <div className="mb-4">
                  <p className="text-2xl font-bold text-blue-600">{product.price}</p>
                </div>

                {/* Features */}
                <div className="mb-4 space-y-1">
                  {product.features.slice(0, 2).map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-gray-600">
                      <span className="text-blue-600">✓</span>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Add to Cart Button */}
                <button
                  disabled={!product.inStock}
                  className={`w-full py-2 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 mt-auto ${
                    product.inStock
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-300 text-gray-600 cursor-not-allowed'
                  }`}
                >
                  <ShoppingCart size={18} />
                  {product.inStock ? 'Tambah Keranjang' : 'Stok Habis'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Our Products Section */}
      <section className="bg-white py-12">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Mengapa Pilih Produk Kami?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl mb-4">🏆</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Kualitas Premium</h3>
              <p className="text-gray-600">Semua produk dipilih dan teruji untuk hasil terbaik</p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-4">💰</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Harga Kompetitif</h3>
              <p className="text-gray-600">Dapatkan harga terbaik dengan kualitas terjamin</p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Pengiriman Cepat</h3>
              <p className="text-gray-600">Gratis ongkir untuk pembelian tertentu di area Jawa</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-50 py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Butuh Konsultasi Produk?</h2>
          <p className="text-gray-700 mb-8">
            Tim ahli kami siap membantu Anda memilih produk yang tepat sesuai kebutuhan
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
              Hubungi Sales
            </button>
            <button className="border-2 border-blue-600 text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
              Lihat Katalog
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Product
