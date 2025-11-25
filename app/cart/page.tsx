'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { useCartStore, CartItem } from '@/lib/stores/cartStore'

function CartItemRow({ item, onUpdateQuantity, onRemove, isUpdating }: {
  item: CartItem
  onUpdateQuantity: (itemId: number, quantity: number) => void
  onRemove: (itemId: number) => void
  isUpdating: boolean
}) {
  const price = parseFloat(item.variant_price)
  const comparePrice = item.variant_compare_price ? parseFloat(item.variant_compare_price) : null
  const lineTotal = price * item.quantity

  return (
    <div className="flex flex-col sm:flex-row gap-4 py-6 border-b border-gray-200">
      {/* Product Image */}
      <div className="w-full sm:w-32 h-32 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
        {item.primary_image ? (
          <Image
            src={item.primary_image}
            alt={item.product_name}
            width={128}
            height={128}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="flex-1">
        <div className="flex flex-col sm:flex-row sm:justify-between gap-2">
          <div>
            <Link
              href={`/products/${item.product_slug}`}
              className="text-lg font-medium text-gray-900 hover:text-pink-600"
            >
              {item.product_name}
            </Link>
            {item.brand_name && (
              <p className="text-sm text-gray-500 mt-0.5">{item.brand_name}</p>
            )}
            {item.variant_attributes && Object.keys(item.variant_attributes).length > 0 && (
              <p className="text-sm text-gray-500 mt-1">
                {Object.entries(item.variant_attributes).map(([key, value]) => `${key}: ${value}`).join(', ')}
              </p>
            )}
            <p className="text-xs text-gray-400 mt-1">SKU: {item.variant_sku}</p>
          </div>

          {/* Price */}
          <div className="text-right">
            <div className="flex items-center gap-2 sm:justify-end">
              <span className="text-lg font-semibold text-gray-900">
                LKR {price.toLocaleString()}
              </span>
              {comparePrice && comparePrice > price && (
                <span className="text-sm text-gray-400 line-through">
                  LKR {comparePrice.toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Quantity & Actions */}
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-4">
            {/* Quantity Controls */}
            <div className="flex items-center border border-gray-200 rounded-lg">
              <button
                onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                disabled={isUpdating || item.quantity <= 1}
                className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
              </button>
              <span className="w-12 text-center text-sm font-medium">{item.quantity}</span>
              <button
                onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                disabled={isUpdating || item.quantity >= item.variant_stock}
                className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>

            {/* Remove Button */}
            <button
              onClick={() => onRemove(item.id)}
              disabled={isUpdating}
              className="text-sm text-gray-500 hover:text-red-500 transition-colors disabled:opacity-50"
            >
              Remove
            </button>
          </div>

          {/* Line Total */}
          <div className="text-right">
            <span className="text-lg font-semibold text-gray-900">
              LKR {lineTotal.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Stock Warning */}
        {item.variant_stock <= 5 && item.variant_stock > 0 && (
          <p className="text-sm text-orange-600 mt-2">
            Only {item.variant_stock} left in stock
          </p>
        )}
      </div>
    </div>
  )
}

export default function CartPage() {
  const {
    items,
    itemCount,
    subtotal,
    isLoading,
    error,
    fetchCart,
    updateQuantity,
    removeItem,
    clearCart,
    clearError
  } = useCartStore()

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  const handleUpdateQuantity = async (itemId: number, quantity: number) => {
    if (quantity < 1) return
    await updateQuantity(itemId, quantity)
  }

  const handleRemoveItem = async (itemId: number) => {
    await removeItem(itemId)
  }

  const handleClearCart = async () => {
    if (window.confirm('Are you sure you want to clear your entire cart?')) {
      await clearCart()
    }
  }

  // Calculate shipping (free over 5000)
  const shippingThreshold = 5000
  const shippingCost = subtotal >= shippingThreshold ? 0 : 350
  const amountForFreeShipping = Math.max(0, shippingThreshold - subtotal)
  const total = subtotal + shippingCost

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm mb-8">
          <Link href="/" className="text-gray-500 hover:text-gray-700">Home</Link>
          <span className="text-gray-400">/</span>
          <span className="text-gray-900">Shopping Cart</span>
        </nav>

        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-8">Shopping Cart</h1>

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
          <div className="text-center py-16">
            <svg className="w-24 h-24 mx-auto text-gray-300 mb-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-8">Looks like you haven&apos;t added anything to your cart yet.</p>
            <Link
              href="/shop"
              className="inline-block px-8 py-3 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 transition-colors"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="lg:grid lg:grid-cols-12 lg:gap-12">
            {/* Cart Items */}
            <div className="lg:col-span-8">
              <div className="bg-white rounded-xl shadow-sm p-6">
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">
                    {itemCount} {itemCount === 1 ? 'Item' : 'Items'}
                  </h2>
                  <button
                    onClick={handleClearCart}
                    disabled={isLoading}
                    className="text-sm text-gray-500 hover:text-red-500 transition-colors disabled:opacity-50"
                  >
                    Clear Cart
                  </button>
                </div>

                {/* Items */}
                <div className="divide-y divide-gray-100">
                  {items.map((item) => (
                    <CartItemRow
                      key={item.id}
                      item={item}
                      onUpdateQuantity={handleUpdateQuantity}
                      onRemove={handleRemoveItem}
                      isUpdating={isLoading}
                    />
                  ))}
                </div>
              </div>

              {/* Continue Shopping */}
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
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4 mt-8 lg:mt-0">
              <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
                <h2 className="text-lg font-semibold text-gray-900 mb-6">Order Summary</h2>

                <div className="space-y-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>LKR {subtotal.toLocaleString()}</span>
                  </div>

                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    {shippingCost === 0 ? (
                      <span className="text-green-600">Free</span>
                    ) : (
                      <span>LKR {shippingCost.toLocaleString()}</span>
                    )}
                  </div>

                  {amountForFreeShipping > 0 && (
                    <div className="p-3 bg-pink-50 rounded-lg">
                      <p className="text-sm text-pink-700">
                        Add LKR {amountForFreeShipping.toLocaleString()} more for free shipping!
                      </p>
                      <div className="mt-2 h-2 bg-pink-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-pink-500 rounded-full"
                          style={{ width: `${Math.min(100, (subtotal / shippingThreshold) * 100)}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between text-lg font-semibold text-gray-900">
                      <span>Total</span>
                      <span>LKR {total.toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Including all taxes</p>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="mt-6 block w-full py-3 bg-pink-600 text-white text-center font-medium rounded-lg hover:bg-pink-700 transition-colors"
                >
                  Proceed to Checkout
                </Link>

                {/* Trust Badges */}
                <div className="mt-6 pt-6 border-t border-gray-100">
                  <div className="flex items-center justify-center gap-4 text-gray-400">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                  <p className="text-xs text-gray-400 text-center mt-2">
                    Secure checkout - Fast delivery - Easy returns
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
