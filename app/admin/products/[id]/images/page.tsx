'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { useAuthStore } from '@/lib/stores/authStore'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

interface ProductImage {
  id: number
  product_id: number
  image_path: string
  is_primary: boolean
  display_order: number
  created_at: string
}

interface Product {
  id: number
  name: string
  slug: string
  sku: string
}

export default function ProductImagesPage() {
  const params = useParams()
  const router = useRouter()
  const productId = params.id as string
  const { token } = useAuthStore()

  const [product, setProduct] = useState<Product | null>(null)
  const [images, setImages] = useState<ProductImage[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)

  // Fetch product and images
  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      // Fetch product details
      const productResponse = await fetch(`${API_URL}/admin/products/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const productData = await productResponse.json()

      if (!productResponse.ok) {
        throw new Error(productData.error || 'Failed to fetch product')
      }
      setProduct(productData.data)

      // Fetch images
      const imagesResponse = await fetch(`${API_URL}/admin/products/${productId}/images`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const imagesData = await imagesResponse.json()

      if (imagesResponse.ok && imagesData.success) {
        setImages(imagesData.data.images || [])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [productId, token])

  useEffect(() => {
    if (token && productId) {
      fetchData()
    }
  }, [token, productId, fetchData])

  // Handle file upload
  const handleUpload = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return

    setUploading(true)
    setError(null)
    setSuccess(null)

    try {
      const formData = new FormData()

      if (files.length === 1) {
        // Single file upload
        formData.append('image', files[0])

        const response = await fetch(`${API_URL}/admin/products/${productId}/images`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Failed to upload image')
        }

        setSuccess('Image uploaded successfully')
      } else {
        // Multiple files upload
        Array.from(files).forEach(file => {
          formData.append('images', file)
        })

        const response = await fetch(`${API_URL}/admin/products/${productId}/images/bulk`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Failed to upload images')
        }

        setSuccess(data.message || `${files.length} images uploaded successfully`)
      }

      // Refresh images
      await fetchData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload')
    } finally {
      setUploading(false)
    }
  }

  // Handle drag and drop
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUpload(e.dataTransfer.files)
    }
  }

  // Handle file input change
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleUpload(e.target.files)
    }
  }

  // Set image as primary
  const handleSetPrimary = async (imageId: number) => {
    try {
      setError(null)

      const response = await fetch(
        `${API_URL}/admin/products/${productId}/images/${imageId}/primary`,
        {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to set primary image')
      }

      setImages(data.data.images)
      setSuccess('Primary image updated')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update')
    }
  }

  // Delete image
  const handleDelete = async (imageId: number) => {
    if (!confirm('Are you sure you want to delete this image?')) return

    try {
      setError(null)

      const response = await fetch(
        `${API_URL}/admin/products/${productId}/images/${imageId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete image')
      }

      setImages(data.data.images)
      setSuccess('Image deleted')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete')
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-600">Loading...</p>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Product not found</p>
        <Link href="/admin/products" className="text-pink-600 hover:underline mt-4 inline-block">
          Back to Products
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link href="/admin/products" className="hover:text-pink-600">
              Products
            </Link>
            <span>/</span>
            <Link href={`/admin/products/${productId}/variants`} className="hover:text-pink-600">
              {product.name}
            </Link>
            <span>/</span>
            <span className="text-gray-900">Images</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Product Images</h1>
          <p className="text-gray-500 mt-1">Manage images for {product.name}</p>
        </div>
        <div className="flex gap-3">
          <Link
            href={`/admin/products/${productId}/variants`}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Manage Variants
          </Link>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          {success}
        </div>
      )}

      {/* Upload Zone */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload Images</h2>

        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragActive
              ? 'border-pink-500 bg-pink-50'
              : 'border-gray-300 hover:border-pink-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            id="image-upload"
            multiple
            accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            className="hidden"
            disabled={uploading}
          />

          <div className="space-y-4">
            <div className="flex justify-center">
              <svg
                className={`w-12 h-12 ${dragActive ? 'text-pink-500' : 'text-gray-400'}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>

            <div>
              <label
                htmlFor="image-upload"
                className={`cursor-pointer text-pink-600 hover:text-pink-700 font-medium ${
                  uploading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {uploading ? 'Uploading...' : 'Click to upload'}
              </label>
              <span className="text-gray-500"> or drag and drop</span>
            </div>

            <p className="text-sm text-gray-400">
              PNG, JPG, WEBP, GIF up to 5MB (max 10 images per product)
            </p>
          </div>
        </div>

        <p className="text-sm text-gray-500 mt-3">
          {images.length}/10 images uploaded
        </p>
      </div>

      {/* Images Grid */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Current Images ({images.length})
        </h2>

        {images.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>No images uploaded yet</p>
            <p className="text-sm mt-1">Upload images to display on your product page</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image) => (
              <div
                key={image.id}
                className={`relative group rounded-lg overflow-hidden border-2 ${
                  image.is_primary ? 'border-pink-500' : 'border-gray-200'
                }`}
              >
                {/* Image */}
                <div className="aspect-square relative bg-gray-100">
                  <Image
                    src={`${API_URL.replace('/api', '')}${image.image_path}`}
                    alt={`Product image ${image.display_order + 1}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                </div>

                {/* Primary Badge */}
                {image.is_primary && (
                  <div className="absolute top-2 left-2 bg-pink-500 text-white text-xs font-medium px-2 py-1 rounded">
                    Primary
                  </div>
                )}

                {/* Overlay Actions */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                  {!image.is_primary && (
                    <button
                      onClick={() => handleSetPrimary(image.id)}
                      className="p-2 bg-white rounded-full text-gray-700 hover:text-pink-600 hover:bg-pink-50"
                      title="Set as primary"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(image.id)}
                    className="p-2 bg-white rounded-full text-gray-700 hover:text-red-600 hover:bg-red-50"
                    title="Delete"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                {/* Order Number */}
                <div className="absolute bottom-2 right-2 bg-gray-900 bg-opacity-75 text-white text-xs px-2 py-1 rounded">
                  #{image.display_order + 1}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Help Section */}
      <div className="bg-blue-50 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-800 mb-2">Tips for Product Images</h3>
        <ul className="text-sm text-blue-600 space-y-1">
          <li>- Use high-quality images (at least 800x800 pixels)</li>
          <li>- The primary image appears on product listings and search results</li>
          <li>- Upload multiple angles to showcase your product</li>
          <li>- Use consistent lighting and backgrounds across images</li>
        </ul>
      </div>
    </div>
  )
}
