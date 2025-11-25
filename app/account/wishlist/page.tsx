'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useWishlistStore, WishlistItem } from '@/lib/stores/wishlistStore'
import { useCustomerAuthStore } from '@/lib/stores/customerAuthStore'

function WishlistItemCard({ item, onRemove, isRemoving }: {
  item: WishlistItem
  onRemove: (productId: number) => void
  isRemoving: boolean
}) {
  const formatPrice = (price: number | null) => {
    if (price === null) return 'Price unavailable'
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price)
  }

  const isOutOfStock = item.total_stock <= 0

  return (
    <div className="flex flex-col sm:flex-row gap-4 py-6 border-b border-gray-200">
      {/* Product Image */}
      <Link href={`/shop/${item.product_slug}`} className="w-full sm:w-32 h-32 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 block">
        {item.primary_image ? (
          <Image
            src={item.primary_image}
            alt={item.product_name}
            width={128}
            height={128}
            className="w-full h-full object-cover hover:scale-105 transition-transform"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </Link>

      {/* Product Details */}
      <div className="flex-1">
        <div className="flex flex-col sm:flex-row sm:justify-between gap-2">
          <div>
            {item.brand_name && (
              <p className="text-xs text-pink-600 uppercase tracking-wider font-medium">
                {item.brand_name}
              </p>
            )}
            <Link
              href={`/shop/${item.product_slug}`}
              className="text-lg font-medium text-gray-900 hover:text-pink-600 mt-1 block"
            >
              {item.product_name}
            </Link>
            <p className="text-sm text-gray-500 mt-1">
              Added on {new Date(item.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })}
            </p>
          </div>

          {/* Price */}
          <div className="text-right">
            <span className="text-lg font-semibold text-gray-900">
              {formatPrice(item.min_price)}
            </span>
            {item.min_price !== item.max_price && item.max_price && (
              <p className="text-sm text-gray-500">
                - {formatPrice(item.max_price)}
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4 mt-4">
          {/* Stock Status */}
          <span className={`text-sm font-medium ${isOutOfStock ? 'text-red-600' : 'text-green-600'}`}>
            {isOutOfStock ? 'Out of Stock' : 'In Stock'}
          </span>

          <div className="flex-1" />

          {/* Remove Button */}
          <button
            onClick={() => onRemove(item.product_id)}
            disabled={isRemoving}
            className="text-sm text-gray-500 hover:text-red-500 transition-colors disabled:opacity-50"
          >
            Remove
          </button>

          {/* View Product Button */}
          <Link
            href={`/shop/${item.product_slug}`}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              isOutOfStock
                ? 'bg-gray-100 text-gray-500'
                : 'bg-pink-600 text-white hover:bg-pink-700'
            }`}
          >
            {isOutOfStock ? 'View Product' : 'View & Buy'}
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function WishlistPage() {
  const { token } = useCustomerAuthStore()
  const {
    items,
    itemCount,
    isLoading,
    error,
    fetchWishlist,
    removeFromWishlist,
    clearWishlist,
    clearError
  } = useWishlistStore()

  useEffect(() => {
    if (token) {
      fetchWishlist()
    }
  }, [token, fetchWishlist])

  const handleRemoveItem = async (productId: number) => {
    await removeFromWishlist(productId)
  }

  const handleClearWishlist = async () => {
    if (window.confirm('Are you sure you want to clear your entire wishlist?')) {
      await clearWishlist()
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-serif font-bold text-gray-900">My Wishlist</h1>
        {itemCount > 0 && (
          <span className="text-gray-500">
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </span>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg flex items-center justify-between">
          <span className="text-red-600">{error}</span>
          <button onClick={clearError} className="text-red-400 hover:text-red-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {isLoading && items.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-600 border-t-transparent" />
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl shadow-sm">
          <svg className="w-24 h-24 mx-auto text-gray-300 mb-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Your wishlist is empty</h2>
          <p className="text-gray-500 mb-8">Save items you love to your wishlist and revisit them anytime.</p>
          <Link
            href="/shop"
            className="inline-block px-8 py-3 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-6">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              Saved Items
            </h2>
            <button
              onClick={handleClearWishlist}
              disabled={isLoading}
              className="text-sm text-gray-500 hover:text-red-500 transition-colors disabled:opacity-50"
            >
              Clear All
            </button>
          </div>

          {/* Items */}
          <div className="divide-y divide-gray-100">
            {items.map((item) => (
              <WishlistItemCard
                key={item.id}
                item={item}
                onRemove={handleRemoveItem}
                isRemoving={isLoading}
              />
            ))}
          </div>
        </div>
      )}

      {/* Continue Shopping */}
      {items.length > 0 && (
        <div className="mt-6">
          <Link
            href="/shop"
            className="inline-flex items-center text-pink-600 hover:text-pink-700 font-medium"
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Continue Shopping
          </Link>
        </div>
      )}
    </div>
  )
}
