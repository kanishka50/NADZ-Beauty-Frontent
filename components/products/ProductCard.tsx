'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useWishlistStore } from '@/lib/stores/wishlistStore'
import { useCustomerAuthStore } from '@/lib/stores/customerAuthStore'
import { useRouter } from 'next/navigation'

interface ProductCardProps {
  product: {
    id: number
    name: string
    slug: string
    brand_name: string
    brand_slug?: string
    category_name: string
    category_slug?: string
    min_price: number | null
    max_price: number | null
    total_stock: number
    is_featured: boolean
    is_new_arrival: boolean
    primary_image?: string | null
    description?: string | null
  }
  className?: string
}

export function ProductCard({ product, className = '' }: ProductCardProps) {
  const router = useRouter()
  const { isAuthenticated } = useCustomerAuthStore()
  const { toggleWishlist, isInWishlist, isLoading } = useWishlistStore()

  const isWishlisted = isInWishlist(product.id)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price)
  }

  const handleWishlistClick = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!isAuthenticated) {
      router.push(`/login?redirect=/shop/${product.slug}`)
      return
    }

    await toggleWishlist(product.id)
  }

  const isOutOfStock = product.total_stock <= 0
  const hasMultiplePrices = product.min_price !== product.max_price && product.max_price

  return (
    <div className={`group relative bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 ${className}`}>
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
        {product.is_new_arrival && (
          <span className="bg-pink-600 text-white text-xs font-semibold px-2 py-1 rounded">
            NEW
          </span>
        )}
        {product.is_featured && !product.is_new_arrival && (
          <span className="bg-amber-500 text-white text-xs font-semibold px-2 py-1 rounded">
            FEATURED
          </span>
        )}
        {isOutOfStock && (
          <span className="bg-gray-500 text-white text-xs font-semibold px-2 py-1 rounded">
            OUT OF STOCK
          </span>
        )}
      </div>

      {/* Wishlist Button */}
      <button
        onClick={handleWishlistClick}
        disabled={isLoading}
        className={`absolute top-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 ${
          isWishlisted
            ? 'bg-pink-600 text-white'
            : 'bg-white/80 text-gray-600 hover:bg-pink-50 hover:text-pink-600'
        } shadow-sm disabled:opacity-50`}
        title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
      >
        <svg
          className="w-5 h-5"
          fill={isWishlisted ? 'currentColor' : 'none'}
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
      </button>

      {/* Product Image */}
      <Link href={`/shop/${product.slug}`} className="block aspect-square relative overflow-hidden bg-gray-100">
        {product.primary_image ? (
          <Image
            src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000'}${product.primary_image}`}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-pink-50 to-gray-100">
            <svg
              className="w-16 h-16 text-gray-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        )}

        {/* Quick View Overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <span className="bg-white text-gray-900 px-4 py-2 rounded-full text-sm font-medium transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            Quick View
          </span>
        </div>
      </Link>

      {/* Product Info */}
      <div className="p-4">
        {/* Brand */}
        <Link
          href={`/brands/${product.brand_slug || product.brand_name.toLowerCase().replace(/\s+/g, '-')}`}
          className="text-xs text-pink-600 hover:text-pink-700 uppercase tracking-wider font-medium"
        >
          {product.brand_name}
        </Link>

        {/* Product Name */}
        <Link href={`/shop/${product.slug}`}>
          <h3 className="mt-1 text-gray-900 font-medium leading-snug hover:text-pink-600 transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>

        {/* Category */}
        <Link
          href={`/categories/${product.category_slug || product.category_name.toLowerCase().replace(/\s+/g, '-')}`}
          className="text-xs text-gray-500 hover:text-gray-700 mt-1 block"
        >
          {product.category_name}
        </Link>

        {/* Price */}
        <div className="mt-3 flex items-baseline gap-2">
          {product.min_price !== null ? (
            <>
              <span className="text-lg font-semibold text-gray-900">
                {hasMultiplePrices ? 'From ' : ''}
                {formatPrice(product.min_price)}
              </span>
            </>
          ) : (
            <span className="text-gray-500 text-sm">Price unavailable</span>
          )}
        </div>

        {/* Add to Cart Button */}
        <Link
          href={`/shop/${product.slug}`}
          className={`mt-4 w-full py-2.5 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center ${
            isOutOfStock
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-pink-600 text-white hover:bg-pink-700'
          }`}
        >
          {isOutOfStock ? 'Out of Stock' : 'View Product'}
        </Link>
      </div>
    </div>
  )
}

export default ProductCard
