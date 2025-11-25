'use client'

import { useState, useEffect, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { SearchBar } from '@/components/search/SearchBar'

interface Product {
  id: number
  name: string
  slug: string
  description: string | null
  brand_name: string | null
  category_name: string | null
  min_price: number | null
  max_price: number | null
  image_url: string | null
  rating_avg: number | null
  review_count: number
}

interface SearchResponse {
  success: boolean
  data: {
    products: Product[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
  }
}

function SearchResults() {
  const searchParams = useSearchParams()
  const query = searchParams.get('q') || ''

  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0
  })
  const [sortBy, setSortBy] = useState('relevance')

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

  const searchProducts = useCallback(async (searchQuery: string, page: number, sort: string) => {
    if (!searchQuery || searchQuery.length < 2) {
      setProducts([])
      return
    }

    setIsLoading(true)
    try {
      const params = new URLSearchParams({
        q: searchQuery,
        page: page.toString(),
        limit: '12',
        sort
      })

      const response = await fetch(`${API_URL}/products/search?${params}`)
      const data: SearchResponse = await response.json()

      if (data.success) {
        setProducts(data.data.products)
        setPagination(data.data.pagination)
      }
    } catch (error) {
      console.error('Search error:', error)
      setProducts([])
    } finally {
      setIsLoading(false)
    }
  }, [API_URL])

  useEffect(() => {
    searchProducts(query, pagination.page, sortBy)
  }, [query, sortBy]) // eslint-disable-line react-hooks/exhaustive-deps

  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }))
    searchProducts(query, newPage, sortBy)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const formatPrice = (price: number | null) => {
    if (!price) return ''
    return `LKR ${price.toLocaleString()}`
  }

  const renderStars = (rating: number | null) => {
    const stars = []
    const ratingValue = rating || 0
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <svg
          key={i}
          className={`w-4 h-4 ${i <= ratingValue ? 'text-yellow-400' : 'text-gray-300'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      )
    }
    return stars
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="max-w-2xl mx-auto">
            <SearchBar className="mb-4" autoFocus={false} />
          </div>

          {query && (
            <div className="mt-4 text-center">
              <h1 className="text-2xl font-bold text-gray-900">
                Search Results for &quot;{query}&quot;
              </h1>
              <p className="text-gray-500 mt-1">
                {pagination.total} {pagination.total === 1 ? 'product' : 'products'} found
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters and Sort */}
        {products.length > 0 && (
          <div className="flex justify-between items-center mb-6">
            <p className="text-sm text-gray-600">
              Showing {((pagination.page - 1) * pagination.limit) + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} results
            </p>

            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600">Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              >
                <option value="relevance">Relevance</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Name: A-Z</option>
                <option value="name_desc">Name: Z-A</option>
                <option value="newest">Newest First</option>
              </select>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : products.length > 0 ? (
          <>
            {/* Product Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <Link
                  key={product.id}
                  href={`/shop/${product.slug}`}
                  className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow group"
                >
                  {/* Product Image */}
                  <div className="aspect-square bg-gray-100 relative overflow-hidden">
                    {product.image_url ? (
                      <Image
                        src={product.image_url}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg className="w-16 h-16 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="p-4">
                    {product.brand_name && (
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                        {product.brand_name}
                      </p>
                    )}
                    <h3 className="font-medium text-gray-900 line-clamp-2 mb-2 group-hover:text-pink-600 transition-colors">
                      {product.name}
                    </h3>

                    {/* Rating */}
                    {product.review_count > 0 && (
                      <div className="flex items-center gap-1 mb-2">
                        <div className="flex">{renderStars(product.rating_avg)}</div>
                        <span className="text-xs text-gray-500">({product.review_count})</span>
                      </div>
                    )}

                    {/* Price */}
                    <div className="flex items-baseline gap-2">
                      {product.min_price && (
                        <span className="text-lg font-bold text-pink-600">
                          {formatPrice(product.min_price)}
                        </span>
                      )}
                      {product.max_price && product.max_price !== product.min_price && (
                        <span className="text-sm text-gray-500">
                          - {formatPrice(product.max_price)}
                        </span>
                      )}
                    </div>

                    {/* Category */}
                    {product.category_name && (
                      <p className="text-xs text-gray-400 mt-2">
                        {product.category_name}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-8">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                >
                  Previous
                </button>

                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                  .filter(page => {
                    return page === 1 ||
                           page === pagination.totalPages ||
                           Math.abs(page - pagination.page) <= 1
                  })
                  .map((page, index, array) => (
                    <span key={page}>
                      {index > 0 && array[index - 1] !== page - 1 && (
                        <span className="px-2 text-gray-400">...</span>
                      )}
                      <button
                        onClick={() => handlePageChange(page)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          page === pagination.page
                            ? 'bg-pink-600 text-white'
                            : 'border border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {page}
                      </button>
                    </span>
                  ))}

                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : query.length >= 2 ? (
          /* No Results */
          <div className="text-center py-20">
            <svg className="w-24 h-24 mx-auto text-gray-300 mb-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No products found</h2>
            <p className="text-gray-500 mb-6">
              We couldn&apos;t find any products matching &quot;{query}&quot;
            </p>
            <div className="space-y-2 text-sm text-gray-600">
              <p>Try these suggestions:</p>
              <ul className="list-disc list-inside">
                <li>Check the spelling of your search term</li>
                <li>Use more general keywords</li>
                <li>Try searching for a product category</li>
              </ul>
            </div>
            <Link
              href="/shop"
              className="inline-block mt-6 px-6 py-3 bg-pink-600 text-white rounded-lg font-medium hover:bg-pink-700 transition-colors"
            >
              Browse All Products
            </Link>
          </div>
        ) : (
          /* Initial State - No Query */
          <div className="text-center py-20">
            <svg className="w-24 h-24 mx-auto text-gray-300 mb-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Search for Products</h2>
            <p className="text-gray-500">
              Enter at least 2 characters to start searching
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <SearchResults />
    </Suspense>
  )
}
