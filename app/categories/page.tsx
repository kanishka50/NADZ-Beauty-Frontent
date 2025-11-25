'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { getCategories, Category } from '@/lib/api/products'

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getCategories()
        setCategories(response.data.categories || [])
      } catch (error) {
        console.error('Error fetching categories:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCategories()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Breadcrumb */}
      <nav className="bg-gray-50 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ol className="flex items-center space-x-2 text-sm">
            <li>
              <Link href="/" className="text-gray-500 hover:text-gray-700">Home</Link>
            </li>
            <li className="text-gray-400">/</li>
            <li className="text-gray-900 font-medium">Categories</li>
          </ol>
        </div>
      </nav>

      {/* Page Header */}
      <div className="bg-gradient-to-r from-pink-50 to-purple-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-serif font-bold text-gray-900">Shop by Category</h1>
          <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
            Browse our collection organized by category to find exactly what you&apos;re looking for.
          </p>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="bg-gray-200 h-48 rounded-xl" />
                <div className="mt-4 h-5 bg-gray-200 rounded w-1/2" />
                <div className="mt-2 h-4 bg-gray-200 rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-16">
            <svg
              className="w-16 h-16 text-gray-300 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
              />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Categories Found</h3>
            <p className="text-gray-500">Check back later for our category collection.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.map((category) => (
              <div
                key={category.id}
                className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-shadow"
              >
                {/* Category Card */}
                <Link
                  href={`/categories/${category.slug}`}
                  className="block p-6 bg-gradient-to-br from-pink-50 to-purple-50 hover:from-pink-100 hover:to-purple-100 transition-colors"
                >
                  <div className="w-16 h-16 rounded-full bg-pink-600 flex items-center justify-center mb-4">
                    <svg
                      className="w-8 h-8 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">{category.name}</h3>
                  {category.description && (
                    <p className="mt-2 text-gray-600 line-clamp-2">{category.description}</p>
                  )}
                  <p className="mt-3 text-sm text-pink-600 font-medium">
                    {category.product_count} {category.product_count === 1 ? 'product' : 'products'}
                  </p>
                </Link>

                {/* Subcategories */}
                {category.subcategories && category.subcategories.length > 0 && (
                  <div className="px-6 py-4 border-t bg-gray-50">
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-2">
                      Subcategories
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {category.subcategories.slice(0, 4).map((subcat) => (
                        <Link
                          key={subcat.id}
                          href={`/categories/${subcat.slug}`}
                          className="px-3 py-1 bg-white text-sm text-gray-700 rounded-full border hover:border-pink-300 hover:text-pink-600 transition-colors"
                        >
                          {subcat.name}
                        </Link>
                      ))}
                      {category.subcategories.length > 4 && (
                        <span className="px-3 py-1 text-sm text-gray-400">
                          +{category.subcategories.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
