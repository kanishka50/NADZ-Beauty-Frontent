'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/stores/authStore'

interface AttributeOption {
  id: number
  attribute_id: number
  option_id: number
  attribute_name?: string
  option_value?: string
}

interface ProductVariant {
  id: number
  product_id: number
  sku: string
  price: number
  compare_at_price: number | null
  cost_price: number | null
  stock_quantity: number
  low_stock_threshold: number
  weight: number | null
  barcode: string | null
  is_active: boolean
  position: number
  created_at: string
  updated_at: string
  attributes: {
    [key: string]: string // e.g., { "Size": "300ml", "Color": "Green" }
  }
}

interface ProductAttribute {
  id: number
  product_id: number
  attribute_name: string
  display_order: number
  options: {
    id: number
    option_value: string
    display_order: number
  }[]
}

interface Product {
  id: number
  name: string
  sku: string
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export default function ProductVariantsPage() {
  const params = useParams()
  const router = useRouter()
  const { token } = useAuthStore()
  const productId = params.id as string

  const [product, setProduct] = useState<Product | null>(null)
  const [variants, setVariants] = useState<ProductVariant[]>([])
  const [attributes, setAttributes] = useState<ProductAttribute[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(null)

  const [formData, setFormData] = useState({
    sku: '',
    price: '',
    compare_at_price: '',
    cost_price: '',
    stock_quantity: '0',
    low_stock_threshold: '10',
    weight: '',
    barcode: '',
    is_active: true,
  })

  // Fetch product and variants
  const fetchData = async () => {
    try {
      const response = await fetch(`${API_URL}/admin/products/${productId}/variants`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      if (data.success) {
        setProduct(data.data.product)
        setAttributes(data.data.attributes || [])
        setVariants(data.data.variants)
      } else {
        setError(data.error || 'Failed to fetch data')
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [productId])

  const handleOpenModal = (variant?: ProductVariant) => {
    if (variant) {
      setEditingVariant(variant)
      setFormData({
        sku: variant.sku,
        price: variant.price.toString(),
        compare_at_price: variant.compare_at_price?.toString() || '',
        cost_price: variant.cost_price?.toString() || '',
        stock_quantity: variant.stock_quantity.toString(),
        low_stock_threshold: variant.low_stock_threshold.toString(),
        weight: variant.weight?.toString() || '',
        barcode: variant.barcode || '',
        is_active: variant.is_active,
      })
    } else {
      setEditingVariant(null)
      setFormData({
        sku: '',
        price: '',
        compare_at_price: '',
        cost_price: '',
        stock_quantity: '0',
        low_stock_threshold: '10',
        weight: '',
        barcode: '',
        is_active: true,
      })
    }
    setShowModal(true)
    setError(null)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingVariant(null)
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    try {
      const url = editingVariant
        ? `${API_URL}/admin/variants/${editingVariant.id}`
        : `${API_URL}/admin/products/${productId}/variants`

      const method = editingVariant ? 'PUT' : 'POST'

      const bodyData: any = {
        sku: formData.sku.trim(),
        price: parseFloat(formData.price),
        stock_quantity: parseInt(formData.stock_quantity),
        low_stock_threshold: parseInt(formData.low_stock_threshold),
        is_active: formData.is_active,
      }

      if (formData.compare_at_price) {
        bodyData.compare_at_price = parseFloat(formData.compare_at_price)
      }
      if (formData.cost_price) {
        bodyData.cost_price = parseFloat(formData.cost_price)
      }
      if (formData.weight) {
        bodyData.weight = parseFloat(formData.weight)
      }
      if (formData.barcode) {
        bodyData.barcode = formData.barcode.trim()
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(bodyData),
      })

      const data = await response.json()

      if (data.success) {
        handleCloseModal()
        fetchData()
      } else {
        setError(data.error || 'Operation failed')
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this variant?')) return

    try {
      const response = await fetch(`${API_URL}/admin/variants/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (data.success) {
        fetchData()
      } else {
        setError(data.error || 'Failed to delete variant')
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    }
  }


  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-600">Loading variants...</p>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-600">Product not found</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <button
          onClick={() => router.push('/admin/products')}
          className="text-gray-600 hover:text-gray-900 mb-4 flex items-center"
        >
          ← Back to Products
        </button>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Product Variants</h1>
            <p className="text-gray-600 mt-1">{product.name}</p>
            <p className="text-sm text-gray-500 mt-1">
              {attributes.length} attribute(s) defined | {variants.length} variant(s)
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => router.push(`/admin/products/${productId}/images`)}
              className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700"
            >
              Manage Images
            </button>
            <button
              onClick={() => router.push(`/admin/products/${productId}/attributes`)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Manage Attributes
            </button>
            <button
              onClick={() => router.push(`/admin/products/${productId}/variants-builder`)}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
            >
              Generate Variants
            </button>
            <button
              onClick={() => handleOpenModal()}
              className="bg-pink-600 text-white px-4 py-2 rounded-md hover:bg-pink-700"
            >
              Add Variant
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Attributes
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                SKU
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Price
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Stock
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {variants.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                  <p className="mb-2">No variants found.</p>
                  {attributes.length === 0 ? (
                    <button
                      onClick={() => router.push(`/admin/products/${productId}/attributes`)}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      Define attributes first →
                    </button>
                  ) : (
                    <button
                      onClick={() => router.push(`/admin/products/${productId}/variants-builder`)}
                      className="text-green-600 hover:text-green-800 text-sm"
                    >
                      Generate variants →
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              variants.map((variant) => (
                <tr key={variant.id}>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(variant.attributes).map(([name, value]) => (
                        <span
                          key={name}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-pink-100 text-pink-800"
                        >
                          {name}: {value}
                        </span>
                      ))}
                      {Object.keys(variant.attributes).length === 0 && (
                        <span className="text-gray-400 italic">No attributes</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {variant.sku}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div>
                      <p className="font-semibold">LKR {Number(variant.price).toLocaleString()}</p>
                      {variant.compare_at_price && (
                        <p className="text-xs text-gray-500 line-through">
                          LKR {Number(variant.compare_at_price).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        variant.stock_quantity === 0
                          ? 'bg-red-100 text-red-800'
                          : variant.stock_quantity <= variant.low_stock_threshold
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {variant.stock_quantity} units
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        variant.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {variant.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleOpenModal(variant)}
                      className="text-indigo-600 hover:text-indigo-900 mr-4"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(variant.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6 max-h-screen overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">
              {editingVariant ? 'Edit Variant' : 'Add Variant'}
            </h2>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                {!editingVariant && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <p className="text-sm text-blue-800">
                      Note: For creating variants with attributes, use the{' '}
                      <button
                        type="button"
                        onClick={() => {
                          handleCloseModal()
                          router.push(`/admin/products/${productId}/variants-builder`)
                        }}
                        className="font-semibold underline"
                      >
                        Variant Builder
                      </button>
                      . This form is for editing existing variants.
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    SKU *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={(e) =>
                      setFormData({ ...formData, sku: e.target.value })
                    }
                    placeholder="PROD-SKU-300ML-GREEN"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Price (LKR) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({ ...formData, price: e.target.value })
                      }
                      placeholder="2999"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Compare At Price (LKR)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.compare_at_price}
                      onChange={(e) =>
                        setFormData({ ...formData, compare_at_price: e.target.value })
                      }
                      placeholder="3999"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cost Price (LKR)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.cost_price}
                      onChange={(e) =>
                        setFormData({ ...formData, cost_price: e.target.value })
                      }
                      placeholder="1500"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.weight}
                      onChange={(e) =>
                        setFormData({ ...formData, weight: e.target.value })
                      }
                      placeholder="0.3"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Stock Quantity
                    </label>
                    <input
                      type="number"
                      value={formData.stock_quantity}
                      onChange={(e) =>
                        setFormData({ ...formData, stock_quantity: e.target.value })
                      }
                      placeholder="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Low Stock Threshold
                    </label>
                    <input
                      type="number"
                      value={formData.low_stock_threshold}
                      onChange={(e) =>
                        setFormData({ ...formData, low_stock_threshold: e.target.value })
                      }
                      placeholder="10"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Barcode
                  </label>
                  <input
                    type="text"
                    value={formData.barcode}
                    onChange={(e) =>
                      setFormData({ ...formData, barcode: e.target.value })
                    }
                    placeholder="123456789012"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={formData.is_active}
                    onChange={(e) =>
                      setFormData({ ...formData, is_active: e.target.checked })
                    }
                    className="h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded"
                  />
                  <label
                    htmlFor="is_active"
                    className="ml-2 block text-sm text-gray-900"
                  >
                    Active
                  </label>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700"
                >
                  {editingVariant ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
