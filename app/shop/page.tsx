'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ProductGrid, ProductFilters } from '@/components/products'
import { getProducts, getCategories, getBrands, Product, Category, Brand } from '@/lib/api/products'

function ShopContent() {
  const searchParams = useSearchParams()

  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false
  })

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        // Fetch categories and brands for filters
        const [categoriesRes, brandsRes] = await Promise.all([
          getCategories(),
          getBrands()
        ])

        setCategories(categoriesRes.data.all || [])
        setBrands(brandsRes.data.brands || [])

        // Build filters from search params
        const filters: any = {}
        const category = searchParams.get('category')
        const brand = searchParams.get('brand')
        const minPrice = searchParams.get('minPrice')
        const maxPrice = searchParams.get('maxPrice')
        const search = searchParams.get('search')
        const inStock = searchParams.get('inStock')
        const sortBy = searchParams.get('sortBy')
        const page = searchParams.get('page')

        if (category) filters.category = category
        if (brand) filters.brand = brand
        if (minPrice) filters.minPrice = parseInt(minPrice)
        if (maxPrice) filters.maxPrice = parseInt(maxPrice)
        if (search) filters.search = search
        if (inStock === 'true') filters.inStock = true
        if (sortBy) filters.sortBy = sortBy
        if (page) filters.page = parseInt(page)
        filters.limit = 12

        // Fetch products
        const productsRes = await getProducts(filters)
        setProducts(productsRes.data.products || [])
        setPagination(productsRes.data.pagination)
      } catch (error) {
        console.error('Error fetching shop data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [searchParams])

  const currentPage = parseInt(searchParams.get('page') || '1')
  const searchQuery = searchParams.get('search')

  return (
    <>
      {/* Breadcrumb */}
      <nav className="bg-gray-50 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ol className="flex items-center space-x-2 text-sm">
            <li>
              <Link href="/" className="text-gray-500 hover:text-gray-700">
                Home
              </Link>
            </li>
            <li className="text-gray-400">/</li>
            <li className="text-gray-900 font-medium">Shop</li>
            {searchQuery && (
              <>
                <li className="text-gray-400">/</li>
                <li className="text-gray-600">Search: &quot;{searchQuery}&quot;</li>
              </>
            )}
          </ol>
        </div>
      </nav>

      {/* Page Header */}
      <div className="bg-gradient-to-r from-pink-50 to-purple-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-serif font-bold text-gray-900">
            {searchQuery ? `Search Results for "${searchQuery}"` : 'Shop All Products'}
          </h1>
          <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
            Discover our curated collection of premium French cosmetics, skincare, and beauty essentials.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className="lg:w-64 flex-shrink-0">
            <ProductFilters
              categories={categories}
              brands={brands}
            />
          </aside>

          {/* Products Grid */}
          <main className="flex-1">
            {/* Results Info */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600">
                {loading ? (
                  'Loading products...'
                ) : (
                  <>
                    Showing {products.length} of {pagination.total} products
                  </>
                )}
              </p>
            </div>

            {/* Products */}
            <ProductGrid products={products} loading={loading} />

            {/* Pagination */}
            {!loading && pagination.totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-2">
                {/* Previous Button */}
                <PaginationLink
                  page={currentPage - 1}
                  disabled={!pagination.hasPrevPage}
                  searchParams={searchParams}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </PaginationLink>

                {/* Page Numbers */}
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  let pageNum
                  if (pagination.totalPages <= 5) {
                    pageNum = i + 1
                  } else if (currentPage <= 3) {
                    pageNum = i + 1
                  } else if (currentPage >= pagination.totalPages - 2) {
                    pageNum = pagination.totalPages - 4 + i
                  } else {
                    pageNum = currentPage - 2 + i
                  }

                  return (
                    <PaginationLink
                      key={pageNum}
                      page={pageNum}
                      active={currentPage === pageNum}
                      searchParams={searchParams}
                    >
                      {pageNum}
                    </PaginationLink>
                  )
                })}

                {/* Next Button */}
                <PaginationLink
                  page={currentPage + 1}
                  disabled={!pagination.hasNextPage}
                  searchParams={searchParams}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </PaginationLink>
              </div>
            )}
          </main>
        </div>
      </div>
    </>
  )
}

interface PaginationLinkProps {
  page: number
  children: React.ReactNode
  disabled?: boolean
  active?: boolean
  searchParams: ReturnType<typeof useSearchParams>
}

function PaginationLink({ page, children, disabled, active, searchParams }: PaginationLinkProps) {
  const params = new URLSearchParams(searchParams.toString())
  params.set('page', page.toString())

  if (disabled) {
    return (
      <span className="px-4 py-2 text-gray-300 cursor-not-allowed">
        {children}
      </span>
    )
  }

  return (
    <Link
      href={`/shop?${params.toString()}`}
      className={`px-4 py-2 rounded-lg transition-colors ${
        active
          ? 'bg-pink-600 text-white'
          : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
      }`}
    >
      {children}
    </Link>
  )
}

export default function ShopPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-600 border-t-transparent" />
        </div>
      }>
        <ShopContent />
      </Suspense>
      <Footer />
    </div>
  )
}
