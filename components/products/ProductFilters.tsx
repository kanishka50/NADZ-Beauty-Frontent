'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'

interface Category {
  id: number
  name: string
  slug: string
  product_count: number
}

interface Brand {
  id: number
  name: string
  slug: string
  product_count: number
}

interface ProductFiltersProps {
  categories: Category[]
  brands: Brand[]
  minPriceRange?: number
  maxPriceRange?: number
}

const sortOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name_asc', label: 'Name: A to Z' },
  { value: 'name_desc', label: 'Name: Z to A' },
]

export function ProductFilters({
  categories,
  brands,
  minPriceRange = 0,
  maxPriceRange = 50000
}: ProductFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [priceRange, setPriceRange] = useState({
    min: searchParams.get('minPrice') ? parseInt(searchParams.get('minPrice')!) : minPriceRange,
    max: searchParams.get('maxPrice') ? parseInt(searchParams.get('maxPrice')!) : maxPriceRange
  })

  const currentCategory = searchParams.get('category') || ''
  const currentBrand = searchParams.get('brand') || ''
  const currentSort = searchParams.get('sortBy') || 'newest'
  const inStock = searchParams.get('inStock') === 'true'

  const updateFilters = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString())

    if (value === null || value === '') {
      params.delete(key)
    } else {
      params.set(key, value)
    }

    // Reset to page 1 when filters change
    params.set('page', '1')

    router.push(`${pathname}?${params.toString()}`)
  }

  const clearAllFilters = () => {
    router.push(pathname)
  }

  const applyPriceFilter = () => {
    const params = new URLSearchParams(searchParams.toString())

    if (priceRange.min > minPriceRange) {
      params.set('minPrice', priceRange.min.toString())
    } else {
      params.delete('minPrice')
    }

    if (priceRange.max < maxPriceRange) {
      params.set('maxPrice', priceRange.max.toString())
    } else {
      params.delete('maxPrice')
    }

    params.set('page', '1')
    router.push(`${pathname}?${params.toString()}`)
  }

  const hasActiveFilters = currentCategory || currentBrand || inStock ||
    priceRange.min > minPriceRange || priceRange.max < maxPriceRange

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0
    }).format(price)
  }

  return (
    <div className="space-y-6">
      {/* Mobile Filter Toggle */}
      <div className="lg:hidden">
        <button
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-lg border border-gray-200"
        >
          <span className="font-medium">Filters</span>
          <svg
            className={`w-5 h-5 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Filters Container */}
      <div className={`space-y-6 ${isFilterOpen ? 'block' : 'hidden lg:block'}`}>
        {/* Sort By */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-3">Sort By</h3>
          <select
            value={currentSort}
            onChange={(e) => updateFilters('sortBy', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Categories */}
        {categories.length > 0 && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-3">Categories</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="category"
                  checked={currentCategory === ''}
                  onChange={() => updateFilters('category', null)}
                  className="w-4 h-4 text-pink-600 focus:ring-pink-500"
                />
                <span className="ml-2 text-gray-700">All Categories</span>
              </label>
              {categories.map((category) => (
                <label key={category.id} className="flex items-center cursor-pointer">
                  <input
                    type="radio"
                    name="category"
                    checked={currentCategory === category.slug}
                    onChange={() => updateFilters('category', category.slug)}
                    className="w-4 h-4 text-pink-600 focus:ring-pink-500"
                  />
                  <span className="ml-2 text-gray-700">
                    {category.name}
                    <span className="text-gray-400 text-sm ml-1">({category.product_count})</span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Brands */}
        {brands.length > 0 && (
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-3">Brands</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="brand"
                  checked={currentBrand === ''}
                  onChange={() => updateFilters('brand', null)}
                  className="w-4 h-4 text-pink-600 focus:ring-pink-500"
                />
                <span className="ml-2 text-gray-700">All Brands</span>
              </label>
              {brands.map((brand) => (
                <label key={brand.id} className="flex items-center cursor-pointer">
                  <input
                    type="radio"
                    name="brand"
                    checked={currentBrand === brand.slug}
                    onChange={() => updateFilters('brand', brand.slug)}
                    className="w-4 h-4 text-pink-600 focus:ring-pink-500"
                  />
                  <span className="ml-2 text-gray-700">
                    {brand.name}
                    <span className="text-gray-400 text-sm ml-1">({brand.product_count})</span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Price Range */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-3">Price Range</h3>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={minPriceRange}
                max={priceRange.max}
                value={priceRange.min}
                onChange={(e) => setPriceRange({ ...priceRange, min: parseInt(e.target.value) || minPriceRange })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                placeholder="Min"
              />
              <span className="text-gray-400">-</span>
              <input
                type="number"
                min={priceRange.min}
                max={maxPriceRange}
                value={priceRange.max}
                onChange={(e) => setPriceRange({ ...priceRange, max: parseInt(e.target.value) || maxPriceRange })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                placeholder="Max"
              />
            </div>
            <button
              onClick={applyPriceFilter}
              className="w-full py-2 px-4 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
            >
              Apply Price Filter
            </button>
          </div>
        </div>

        {/* In Stock Filter */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => updateFilters('inStock', e.target.checked ? 'true' : null)}
              className="w-4 h-4 text-pink-600 rounded focus:ring-pink-500"
            />
            <span className="ml-2 font-medium text-gray-900">In Stock Only</span>
          </label>
        </div>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="w-full py-2.5 px-4 border border-pink-600 text-pink-600 rounded-lg font-medium hover:bg-pink-50 transition-colors"
          >
            Clear All Filters
          </button>
        )}
      </div>
    </div>
  )
}

export default ProductFilters
