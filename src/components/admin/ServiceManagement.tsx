import React, { useState, useEffect } from 'react'
import { 
  adminGetAllServices, 
  adminGetAllCategories,
  adminCreateService, 
  adminUpdateService, 
  adminDeleteService 
} from '../../lib/carwashApi'

interface Service {
  id: string
  category_id: string
  name: string
  description: string
  price: number
  duration_minutes: number
  vehicle_type: string
  size?: string
  display_order: number
  is_starting_price?: boolean
}

interface Category {
  id: string
  name: string
  description: string
  display_order: number
}

interface FormData {
  category_id: string
  name: string
  description: string
  price: number
  duration_minutes: number
  vehicle_type: string
  size: string
  display_order: number
  is_starting_price: boolean
}

const defaultFormData: FormData = {
  category_id: '',
  name: '',
  description: '',
  price: 0,
  duration_minutes: 30,
  vehicle_type: 'car',
  size: '',
  display_order: 0,
  is_starting_price: false
}

export default function ServiceManagement() {
  const [services, setServices] = useState<Service[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState<FormData>(defaultFormData)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    try {
      setLoading(true)
      const [servicesData, categoriesData] = await Promise.all([
        adminGetAllServices(),
        adminGetAllCategories()
      ])
      setServices(servicesData)
      setCategories(categoriesData)
      setError(null)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load data'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  function handleInputChange(field: string, value: any) {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    
    if (!formData.category_id || !formData.name || !formData.price) {
      setError('Kategori, nama, dan harga harus diisi')
      return
    }

    try {
      if (editingId) {
        await adminUpdateService(editingId, formData)
      } else {
        await adminCreateService(formData)
      }
      
      await fetchData()
      setShowForm(false)
      setEditingId(null)
      setFormData(defaultFormData)
      setError(null)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save service'
      setError(msg)
    }
  }

  async function handleDelete(serviceId: string) {
    if (window.confirm('Apakah Anda yakin ingin menghapus layanan ini?')) {
      try {
        await adminDeleteService(serviceId)
        await fetchData()
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to delete service'
        setError(msg)
      }
    }
  }

  function startEdit(service: Service) {
    setFormData({
      category_id: service.category_id,
      name: service.name,
      description: service.description,
      price: service.price,
      duration_minutes: service.duration_minutes,
      vehicle_type: service.vehicle_type,
      size: service.size || '',
      display_order: service.display_order,
      is_starting_price: service.is_starting_price || false
    })
    setEditingId(service.id)
    setShowForm(true)
  }

  function getCategoryName(categoryId: string) {
    return categories.find((c: Category) => c.id === categoryId)?.name || 'Unknown'
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">🔧 Manajemen Layanan</h2>
          <button
            onClick={() => {
              setShowForm(!showForm)
              setEditingId(null)
              setFormData(defaultFormData)
            }}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            {showForm ? '✕ Tutup Form' : '+ Tambah Layanan'}
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Form */}
        {showForm && (
          <div className="mb-6 p-6 bg-white rounded-lg shadow border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingId ? 'Edit Layanan' : 'Tambah Layanan Baru'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kategori *</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => handleInputChange('category_id', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">Pilih Kategori</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nama Layanan *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    placeholder="Contoh: Cuci Standar"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Harga (Rp) *</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => handleInputChange('price', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    placeholder="50000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Durasi (Menit)</label>
                  <input
                    type="number"
                    value={formData.duration_minutes}
                    onChange={(e) => handleInputChange('duration_minutes', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipe Kendaraan</label>
                  <select
                    value={formData.vehicle_type}
                    onChange={(e) => handleInputChange('vehicle_type', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="car">Mobil</option>
                    <option value="motorcycle">Motor</option>
                    <option value="truck">Truk</option>
                    <option value="all">Semua Tipe</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ukuran</label>
                  <input
                    type="text"
                    value={formData.size}
                    onChange={(e) => handleInputChange('size', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    placeholder="Contoh: Small, Medium, Large"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Urutan Tampil</label>
                  <input
                    type="number"
                    value={formData.display_order}
                    onChange={(e) => handleInputChange('display_order', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="starting_price"
                    checked={formData.is_starting_price}
                    onChange={(e) => handleInputChange('is_starting_price', e.target.checked)}
                    className="h-4 w-4 text-blue-600"
                  />
                  <label htmlFor="starting_price" className="ml-2 text-sm text-gray-700">
                    Harga mulai dari?
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  rows={3}
                  placeholder="Deskripsi lengkap layanan..."
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {editingId ? 'Update' : 'Simpan'} Layanan
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Services List */}
        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="text-gray-600 mt-2">Loading services...</p>
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <p className="text-gray-600">No services found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {services.map(service => (
              <div key={service.id} className="p-4 bg-white rounded-lg shadow border border-gray-200 hover:shadow-md transition">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{service.name}</h3>
                    <p className="text-sm text-gray-500">{getCategoryName(service.category_id)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600">
                      Rp {service.price.toLocaleString('id-ID')}
                    </p>
                    {service.is_starting_price && (
                      <p className="text-xs text-orange-600">Harga mulai dari</p>
                    )}
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-3">{service.description}</p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3 text-sm">
                  <div>
                    <span className="text-gray-500">Durasi:</span>
                    <p className="font-medium">{service.duration_minutes} menit</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Tipe:</span>
                    <p className="font-medium capitalize">{service.vehicle_type}</p>
                  </div>
                  {service.size && (
                    <div>
                      <span className="text-gray-500">Ukuran:</span>
                      <p className="font-medium">{service.size}</p>
                    </div>
                  )}
                  <div>
                    <span className="text-gray-500">Order:</span>
                    <p className="font-medium">{service.display_order}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => startEdit(service)}
                    className="flex-1 px-3 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleDelete(service.id)}
                    className="flex-1 px-3 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                  >
                    🗑️ Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
