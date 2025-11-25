'use client'

import { useState, useEffect, Suspense } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ProductGrid } from '@/components/products'
import { getBrandBySlug, Product } from '@/lib/api/products'

interface Brand {
  id: number
  name: string
  slug: string
  description: string | null
  logo: string | null
  categories?: { id: number; name: string; slug: string; product_count: number }[]
}

function BrandContent() {
  const params = useParams()
  const searchParams = useSearchParams()
  const slug = params.slug as string

  const [brand, setBrand] = useState<Brand | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false
  })

  const currentPage = parseInt(searchParams.get('page') || '1')
  const sortBy = searchParams.get('sortBy') || 'newest'
  const categoryFilter = searchParams.get('category') || ''

  useEffect(() => {
    const fetchBrand = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await getBrandBySlug(slug, {
          page: currentPage,
          limit: 12,
          sortBy,
          category: categoryFilter || undefined
        })

        if (response.success) {
          setBrand(response.data.brand)
          setProducts(response.data.products || [])
          setPagination(response.data.pagination)
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load brand')
      } finally {
        setLoading(false)
      }
    }

    if (slug) {
      fetchBrand()
    }
  }, [slug, currentPage, sortBy, categoryFilter])

  const sortOptions = [
    { value: 'newest', label: 'Newest' },
    { value: 'popular', label: 'Most Popular' },
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
    { value: 'name_asc', label: 'Name: A to Z' },
  ]

  const handleSortChange = (newSort: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('sortBy', newSort)
    params.set('page', '1')
    window.location.href = `/brands/${slug}?${params.toString()}`
  }

  const handleCategoryChange = (newCategory: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (newCategory) {
      params.set('category', newCategory)
    } else {
      params.delete('category')
    }
    params.set('page', '1')
    window.location.href = `/brands/${slug}?${params.toString()}`
  }

  if (loading && !brand) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-600 border-t-transparent" />
      </div>
    )
  }

  if (error || !brand) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Brand Not Found</h2>
        <p className="text-gray-600 mb-6">{error || 'The brand you are looking for does not exist.'}</p>
        <Link
          href="/shop"
          className="px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
        >
          Browse All Products
        </Link>
      </div>
    )
  }

  return (
    <>
      {/* Breadcrumb */}
      <nav className="bg-gray-50 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ol className="flex items-center space-x-2 text-sm">
            <li>
              <Link href="/" className="text-gray-500 hover:text-gray-700">Home</Link>
            </li>
            <li className="text-gray-400">/</li>
            <li>
              <Link href="/brands" className="text-gray-500 hover:text-gray-700">Brands</Link>
            </li>
            <li className="text-gray-400">/</li>
            <li className="text-gray-900 font-medium">{brand.name}</li>
          </ol>
        </div>
      </nav>

      {/* Brand Header */}
      <div className="bg-gradient-to-r from-pink-50 to-purple-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {brand.logo && (
              <div className="w-24 h-24 bg-white rounded-xl shadow-sm flex items-center justify-center p-4">
                <Image
                  src={brand.logo}
                  alt={brand.name}
                  width={80}
                  height={80}
                  className="object-contain"
                />
              </div>
            )}
            <div>
              <h1 className="text-4xl font-serif font-bold text-gray-900">{brand.name}</h1>
              {brand.description && (
                <p className="mt-2 text-lg text-gray-600 max-w-3xl">{brand.description}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Category Filters */}
      {brand.categories && brand.categories.length > 0 && (
        <div className="bg-white border-b py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => handleCategoryChange('')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  !categoryFilter
                    ? 'bg-pink-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All Products
              </button>
              {brand.categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryChange(cat.slug)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    categoryFilter === cat.slug
                      ? 'bg-pink-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {cat.name}
                  <span className="ml-1 opacity-70">({cat.product_count})</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Products Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <p className="text-gray-600">
            {loading ? 'Loading...' : `${pagination.total} products`}
          </p>

          <div className="flex items-center gap-4">
            <label className="text-sm text-gray-600">Sort by:</label>
            <select
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Products Grid */}
        <ProductGrid products={products} loading={loading} />

        {/* Pagination */}
        {!loading && pagination.totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            {pagination.hasPrevPage && (
              <Link
                href={`/brands/${slug}?page=${currentPage - 1}&sortBy=${sortBy}${categoryFilter ? `&category=${categoryFilter}` : ''}`}
                className="px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Previous
              </Link>
            )}

            <span className="px-4 py-2 text-gray-600">
              Page {currentPage} of {pagination.totalPages}
            </span>

            {pagination.hasNextPage && (
              <Link
                href={`/brands/${slug}?page=${currentPage + 1}&sortBy=${sortBy}${categoryFilter ? `&category=${categoryFilter}` : ''}`}
                className="px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Next
              </Link>
            )}
          </div>
        )}
      </div>
    </>
  )
}

export default function BrandPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-600 border-t-transparent" />
        </div>
      }>
        <BrandContent />
      </Suspense>
      <Footer />
    </div>
  )
}
