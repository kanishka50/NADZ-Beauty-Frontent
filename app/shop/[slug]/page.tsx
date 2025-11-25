'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ProductCard } from '@/components/products'
import { VariantSelector } from '@/components/products/VariantSelector'
import { ProductReviews } from '@/components/reviews'
import { getProductBySlug, ProductDetail, ProductVariant } from '@/lib/api/products'
import { useCartStore } from '@/lib/stores/cartStore'
import { useWishlistStore } from '@/lib/stores/wishlistStore'
import { useCustomerAuthStore } from '@/lib/stores/customerAuthStore'

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string

  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState<'description' | 'ingredients' | 'usage'>('description')
  const [isAddingToCart, setIsAddingToCart] = useState(false)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)

  const { addToCart } = useCartStore()
  const { toggleWishlist, isInWishlist, isLoading: isWishlistLoading } = useWishlistStore()
  const { isAuthenticated } = useCustomerAuthStore()

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await getProductBySlug(slug)
        setProduct(response.data.product)
        // Set first active variant as default
        if (response.data.product.variants.length > 0) {
          const activeVariants = response.data.product.variants.filter(v => v.is_active)
          if (activeVariants.length > 0) {
            setSelectedVariant(activeVariants[0])
          }
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load product')
      } finally {
        setLoading(false)
      }
    }

    if (slug) {
      fetchProduct()
    }
  }, [slug])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price)
  }

  const currentPrice = selectedVariant?.price || product?.min_price
  const comparePrice = selectedVariant?.compare_at_price
  const isOnSale = comparePrice && currentPrice && comparePrice > currentPrice
  const discountPercent = isOnSale ? Math.round((1 - currentPrice! / comparePrice!) * 100) : 0
  const isOutOfStock = selectedVariant ? selectedVariant.stock_quantity <= 0 : true

  const handleQuantityChange = (delta: number) => {
    const newQuantity = quantity + delta
    const maxQuantity = selectedVariant?.stock_quantity || 1
    if (newQuantity >= 1 && newQuantity <= maxQuantity) {
      setQuantity(newQuantity)
    }
  }

  const handleAddToCart = async () => {
    if (!product || !selectedVariant) return

    setIsAddingToCart(true)
    try {
      await addToCart(product.id, selectedVariant.id, quantity)
      // Reset quantity after adding
      setQuantity(1)
    } catch (error) {
      console.error('Failed to add to cart:', error)
    } finally {
      setIsAddingToCart(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-600 border-t-transparent" />
        </div>
        <Footer />
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Product Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'The product you are looking for does not exist.'}</p>
          <Link
            href="/shop"
            className="px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
          >
            Back to Shop
          </Link>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Breadcrumb */}
      <nav className="bg-white border-b py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ol className="flex items-center space-x-2 text-sm flex-wrap">
            <li>
              <Link href="/" className="text-gray-500 hover:text-gray-700">Home</Link>
            </li>
            <li className="text-gray-400">/</li>
            <li>
              <Link href="/shop" className="text-gray-500 hover:text-gray-700">Shop</Link>
            </li>
            {product.category && (
              <>
                <li className="text-gray-400">/</li>
                <li>
                  <Link
                    href={`/categories/${product.category.slug}`}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    {product.category.name}
                  </Link>
                </li>
              </>
            )}
            <li className="text-gray-400">/</li>
            <li className="text-gray-900 font-medium truncate max-w-[200px]">{product.name}</li>
          </ol>
        </div>
      </nav>

      {/* Product Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="aspect-square bg-gray-100 rounded-2xl overflow-hidden relative">
              {product.images && product.images.length > 0 ? (
                <Image
                  src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000'}${product.images[selectedImageIndex]?.url || product.primary_image}`}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              ) : product.primary_image ? (
                <Image
                  src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000'}${product.primary_image}`}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-pink-50 to-gray-100">
                  <svg
                    className="w-24 h-24 text-gray-300"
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

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.is_new_arrival && (
                  <span className="bg-pink-600 text-white text-sm font-semibold px-3 py-1 rounded-full">
                    NEW
                  </span>
                )}
                {isOnSale && (
                  <span className="bg-red-600 text-white text-sm font-semibold px-3 py-1 rounded-full">
                    -{discountPercent}%
                  </span>
                )}
              </div>
            </div>

            {/* Thumbnail Gallery */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.images.map((image, index) => (
                  <button
                    key={image.id}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImageIndex === index
                        ? 'border-pink-600 ring-2 ring-pink-200'
                        : 'border-gray-200 hover:border-pink-400'
                    }`}
                  >
                    <Image
                      src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000'}${image.url}`}
                      alt={`${product.name} - Image ${index + 1}`}
                      width={80}
                      height={80}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Brand */}
            {product.brand && (
              <Link
                href={`/brands/${product.brand.slug}`}
                className="inline-block text-sm text-pink-600 hover:text-pink-700 uppercase tracking-wider font-medium"
              >
                {product.brand.name}
              </Link>
            )}

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-gray-900">
              {product.name}
            </h1>

            {/* SKU */}
            <p className="text-sm text-gray-500">
              SKU: {selectedVariant?.sku || product.sku}
            </p>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              {currentPrice && (
                <span className="text-3xl font-bold text-gray-900">
                  {formatPrice(currentPrice)}
                </span>
              )}
              {isOnSale && comparePrice && (
                <span className="text-xl text-gray-400 line-through">
                  {formatPrice(comparePrice)}
                </span>
              )}
            </div>

            {/* Stock Status */}
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  isOutOfStock
                    ? 'bg-red-50 text-red-700'
                    : selectedVariant && selectedVariant.stock_quantity <= 5
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-green-50 text-green-700'
                }`}
              >
                {isOutOfStock
                  ? 'Out of Stock'
                  : selectedVariant && selectedVariant.stock_quantity <= 5
                  ? `Only ${selectedVariant.stock_quantity} left`
                  : 'In Stock'}
              </span>
            </div>

            {/* Variant Selector */}
            {product.variants.length > 0 && (
              <div className="border-t border-b py-6">
                <VariantSelector
                  variants={product.variants}
                  selectedVariant={selectedVariant}
                  onVariantChange={setSelectedVariant}
                />
              </div>
            )}

            {/* Quantity & Add to Cart */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                {/* Quantity Selector */}
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                    className="px-4 py-3 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                    </svg>
                  </button>
                  <span className="px-4 py-3 text-lg font-medium min-w-[60px] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => handleQuantityChange(1)}
                    disabled={!selectedVariant || quantity >= selectedVariant.stock_quantity}
                    className="px-4 py-3 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </button>
                </div>

                {/* Add to Cart Button */}
                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock || !selectedVariant || isAddingToCart}
                  className={`flex-1 py-4 px-8 rounded-lg font-semibold text-lg transition-colors flex items-center justify-center gap-2 ${
                    isOutOfStock || !selectedVariant || isAddingToCart
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-pink-600 text-white hover:bg-pink-700'
                  }`}
                >
                  {isAddingToCart ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                      Adding...
                    </>
                  ) : isOutOfStock ? (
                    'Out of Stock'
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                      Add to Cart
                    </>
                  )}
                </button>
              </div>

              {/* Wishlist Button */}
              <button
                onClick={async () => {
                  if (!product) return
                  if (!isAuthenticated) {
                    router.push(`/login?redirect=/shop/${slug}`)
                    return
                  }
                  await toggleWishlist(product.id)
                }}
                disabled={isWishlistLoading}
                className={`w-full py-3 px-8 border rounded-lg font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50 ${
                  product && isInWishlist(product.id)
                    ? 'border-pink-600 bg-pink-50 text-pink-600 hover:bg-pink-100'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <svg
                  className="w-5 h-5"
                  fill={product && isInWishlist(product.id) ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                {product && isInWishlist(product.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
              </button>
            </div>

            {/* Product Details Tabs */}
            <div className="border-t pt-8">
              <div className="flex border-b">
                <button
                  onClick={() => setActiveTab('description')}
                  className={`px-6 py-3 font-medium transition-colors ${
                    activeTab === 'description'
                      ? 'text-pink-600 border-b-2 border-pink-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Description
                </button>
                {product.key_ingredients && (
                  <button
                    onClick={() => setActiveTab('ingredients')}
                    className={`px-6 py-3 font-medium transition-colors ${
                      activeTab === 'ingredients'
                        ? 'text-pink-600 border-b-2 border-pink-600'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Ingredients
                  </button>
                )}
                {product.usage_instructions && (
                  <button
                    onClick={() => setActiveTab('usage')}
                    className={`px-6 py-3 font-medium transition-colors ${
                      activeTab === 'usage'
                        ? 'text-pink-600 border-b-2 border-pink-600'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    How to Use
                  </button>
                )}
              </div>

              <div className="py-6">
                {activeTab === 'description' && (
                  <div className="prose prose-gray max-w-none">
                    {product.description ? (
                      <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                        {product.description}
                      </p>
                    ) : (
                      <p className="text-gray-400">No description available.</p>
                    )}
                  </div>
                )}
                {activeTab === 'ingredients' && product.key_ingredients && (
                  <div className="prose prose-gray max-w-none">
                    <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                      {product.key_ingredients}
                    </p>
                  </div>
                )}
                {activeTab === 'usage' && product.usage_instructions && (
                  <div className="prose prose-gray max-w-none">
                    <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                      {product.usage_instructions}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <ProductReviews productId={product.id} productSlug={slug} />

        {/* Related Products */}
        {product.related_products && product.related_products.length > 0 && (
          <div className="mt-20">
            <h2 className="text-2xl font-serif font-bold text-gray-900 mb-8">
              You May Also Like
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {product.related_products.map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} />
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
