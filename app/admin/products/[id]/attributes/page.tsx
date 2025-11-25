'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/stores/authStore'

interface AttributeOption {
  id: number
  attribute_id: number
  option_value: string
  display_order: number
  created_at: string
}

interface ProductAttribute {
  id: number
  product_id: number
  attribute_name: string
  display_order: number
  created_at: string
  updated_at: string
  options: AttributeOption[]
}

interface Product {
  id: number
  name: string
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export default function ProductAttributesPage() {
  const params = useParams()
  const router = useRouter()
  const { token } = useAuthStore()
  const productId = params.id as string

  const [product, setProduct] = useState<Product | null>(null)
  const [attributes, setAttributes] = useState<ProductAttribute[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Attribute Modal
  const [showAttributeModal, setShowAttributeModal] = useState(false)
  const [editingAttribute, setEditingAttribute] = useState<ProductAttribute | null>(null)
  const [attributeFormData, setAttributeFormData] = useState({
    attribute_name: '',
    display_order: '0',
  })

  // Option Modal
  const [showOptionModal, setShowOptionModal] = useState(false)
  const [editingOption, setEditingOption] = useState<AttributeOption | null>(null)
  const [selectedAttributeId, setSelectedAttributeId] = useState<number | null>(null)
  const [optionFormData, setOptionFormData] = useState({
    option_value: '',
    display_order: '0',
  })

  // Fetch product and attributes
  const fetchData = async () => {
    try {
      const response = await fetch(`${API_URL}/admin/products/${productId}/attributes`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      if (data.success) {
        setProduct(data.data.product)
        setAttributes(data.data.attributes)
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

  // Attribute Modal Handlers
  const handleOpenAttributeModal = (attribute?: ProductAttribute) => {
    if (attribute) {
      setEditingAttribute(attribute)
      setAttributeFormData({
        attribute_name: attribute.attribute_name,
        display_order: attribute.display_order.toString(),
      })
    } else {
      setEditingAttribute(null)
      setAttributeFormData({
        attribute_name: '',
        display_order: '0',
      })
    }
    setShowAttributeModal(true)
    setError(null)
  }

  const handleCloseAttributeModal = () => {
    setShowAttributeModal(false)
    setEditingAttribute(null)
    setError(null)
  }

  const handleSubmitAttribute = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    try {
      const url = editingAttribute
        ? `${API_URL}/admin/attributes/${editingAttribute.id}`
        : `${API_URL}/admin/products/${productId}/attributes`

      const method = editingAttribute ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          attribute_name: attributeFormData.attribute_name,
          display_order: parseInt(attributeFormData.display_order),
        }),
      })

      const data = await response.json()

      if (data.success) {
        handleCloseAttributeModal()
        fetchData()
      } else {
        setError(data.error || 'Operation failed')
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    }
  }

  const handleDeleteAttribute = async (id: number) => {
    if (!confirm('Are you sure you want to delete this attribute? All options and variant associations will be deleted.')) return

    try {
      const response = await fetch(`${API_URL}/admin/attributes/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (data.success) {
        fetchData()
      } else {
        setError(data.error || 'Failed to delete attribute')
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    }
  }

  // Option Modal Handlers
  const handleOpenOptionModal = (attributeId: number, option?: AttributeOption) => {
    setSelectedAttributeId(attributeId)
    if (option) {
      setEditingOption(option)
      setOptionFormData({
        option_value: option.option_value,
        display_order: option.display_order.toString(),
      })
    } else {
      setEditingOption(null)
      setOptionFormData({
        option_value: '',
        display_order: '0',
      })
    }
    setShowOptionModal(true)
    setError(null)
  }

  const handleCloseOptionModal = () => {
    setShowOptionModal(false)
    setEditingOption(null)
    setSelectedAttributeId(null)
    setError(null)
  }

  const handleSubmitOption = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    try {
      const url = editingOption
        ? `${API_URL}/admin/attribute-options/${editingOption.id}`
        : `${API_URL}/admin/attributes/${selectedAttributeId}/options`

      const method = editingOption ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          option_value: optionFormData.option_value,
          display_order: parseInt(optionFormData.display_order),
        }),
      })

      const data = await response.json()

      if (data.success) {
        handleCloseOptionModal()
        fetchData()
      } else {
        setError(data.error || 'Operation failed')
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    }
  }

  const handleDeleteOption = async (id: number) => {
    if (!confirm('Are you sure you want to delete this option? Variant associations will be deleted.')) return

    try {
      const response = await fetch(`${API_URL}/admin/attribute-options/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (data.success) {
        fetchData()
      } else {
        setError(data.error || 'Failed to delete option')
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-600">Loading attributes...</p>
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
            <h1 className="text-3xl font-bold text-gray-900">Product Attributes</h1>
            <p className="text-gray-600 mt-1">{product.name}</p>
            <p className="text-sm text-gray-500 mt-2">
              Define attributes like Size, Color, Material, etc. and their options.
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => router.push(`/admin/products/${productId}/variants`)}
              className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
            >
              View Variants
            </button>
            <button
              onClick={() => handleOpenAttributeModal()}
              className="bg-pink-600 text-white px-4 py-2 rounded-md hover:bg-pink-700"
            >
              Add Attribute
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {attributes.length === 0 ? (
        <div className="bg-white shadow rounded-lg p-8 text-center">
          <p className="text-gray-600 mb-4">No attributes defined yet.</p>
          <p className="text-sm text-gray-500 mb-6">
            Start by creating attributes like Size, Color, Material, etc.
          </p>
          <button
            onClick={() => handleOpenAttributeModal()}
            className="bg-pink-600 text-white px-4 py-2 rounded-md hover:bg-pink-700"
          >
            Create First Attribute
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {attributes.map((attribute) => (
            <div key={attribute.id} className="bg-white shadow rounded-lg overflow-hidden">
              <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-b border-gray-200">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {attribute.attribute_name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    Display Order: {attribute.display_order} | {attribute.options.length} option(s)
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleOpenOptionModal(attribute.id)}
                    className="bg-green-600 text-white px-3 py-1 rounded-md hover:bg-green-700 text-sm"
                  >
                    Add Option
                  </button>
                  <button
                    onClick={() => handleOpenAttributeModal(attribute)}
                    className="bg-blue-600 text-white px-3 py-1 rounded-md hover:bg-blue-700 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteAttribute(attribute.id)}
                    className="bg-red-600 text-white px-3 py-1 rounded-md hover:bg-red-700 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="p-6">
                {attribute.options.length === 0 ? (
                  <div className="text-center text-gray-500 py-4">
                    <p>No options defined.</p>
                    <button
                      onClick={() => handleOpenOptionModal(attribute.id)}
                      className="text-pink-600 hover:text-pink-800 text-sm mt-2"
                    >
                      Add first option
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {attribute.options.map((option) => (
                      <div
                        key={option.id}
                        className="border border-gray-200 rounded-lg p-3 hover:border-pink-400 transition-colors"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{option.option_value}</p>
                            <p className="text-xs text-gray-500">Order: {option.display_order}</p>
                          </div>
                          <div className="flex space-x-1 ml-2">
                            <button
                              onClick={() => handleOpenOptionModal(attribute.id, option)}
                              className="text-blue-600 hover:text-blue-800 text-xs"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteOption(option.id)}
                              className="text-red-600 hover:text-red-800 text-xs"
                            >
                              Del
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Attribute Modal */}
      {showAttributeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-4">
              {editingAttribute ? 'Edit Attribute' : 'Add Attribute'}
            </h2>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmitAttribute}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Attribute Name * (e.g., Size, Color, Material)
                  </label>
                  <input
                    type="text"
                    required
                    value={attributeFormData.attribute_name}
                    onChange={(e) =>
                      setAttributeFormData({ ...attributeFormData, attribute_name: e.target.value })
                    }
                    placeholder="Size"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={attributeFormData.display_order}
                    onChange={(e) =>
                      setAttributeFormData({ ...attributeFormData, display_order: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Lower numbers appear first
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleCloseAttributeModal}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700"
                >
                  {editingAttribute ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Option Modal */}
      {showOptionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-4">
              {editingOption ? 'Edit Option' : 'Add Option'}
            </h2>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmitOption}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Option Value * (e.g., 300ml, Green, Cotton)
                  </label>
                  <input
                    type="text"
                    required
                    value={optionFormData.option_value}
                    onChange={(e) =>
                      setOptionFormData({ ...optionFormData, option_value: e.target.value })
                    }
                    placeholder="300ml"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={optionFormData.display_order}
                    onChange={(e) =>
                      setOptionFormData({ ...optionFormData, display_order: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Lower numbers appear first
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleCloseOptionModal}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700"
                >
                  {editingOption ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
