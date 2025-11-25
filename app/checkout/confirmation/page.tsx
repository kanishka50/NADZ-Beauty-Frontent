'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { useCheckoutStore, Order } from '@/lib/stores/checkoutStore'

function OrderConfirmationContent() {
  const searchParams = useSearchParams()
  const orderNumber = searchParams.get('order')
  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (orderNumber) {
      loadOrder()
    } else {
      setIsLoading(false)
    }
  }, [orderNumber])

  const loadOrder = async () => {
    if (!orderNumber) return

    setIsLoading(true)
    setError(null)

    const token = localStorage.getItem('nadz-customer-auth')
    if (!token) {
      setIsLoading(false)
      setError('Please login to view your order')
      return
    }

    try {
      const authData = JSON.parse(token)
      const authToken = authData.state?.token

      if (!authToken) {
        setIsLoading(false)
        setError('Please login to view your order')
        return
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/orders/${orderNumber}`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      )

      const data = await response.json()
      if (response.ok && data.data) {
        // API returns { order: {...}, items: [...] }
        // Combine into single object for the frontend
        const orderData = data.data.order || data.data
        if (data.data.items) {
          orderData.items = data.data.items
        }
        setOrder(orderData)
      } else {
        setError(data.error || 'Failed to load order details')
      }
    } catch (err) {
      console.error('Failed to fetch order:', err)
      setError('Failed to load order details')
    } finally {
      setIsLoading(false)
    }
  }

  if (!orderNumber) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Order Not Found</h2>
        <p className="text-gray-600 mb-8">We couldn&apos;t find your order. Please check your email for confirmation.</p>
        <Link
          href="/shop"
          className="inline-block px-8 py-3 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 transition-colors"
        >
          Continue Shopping
        </Link>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-600 border-t-transparent" />
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Unable to Load Order</h2>
        <p className="text-gray-600 mb-8">{error || 'Order details could not be loaded. Please check your email for confirmation.'}</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => loadOrder()}
            className="px-8 py-3 border border-pink-600 text-pink-600 font-medium rounded-lg hover:bg-pink-50 transition-colors"
          >
            Try Again
          </button>
          <Link
            href="/account/orders"
            className="px-8 py-3 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 transition-colors"
          >
            View All Orders
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Success Header */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">Thank You for Your Order!</h1>
        <p className="text-gray-600">
          Your order has been confirmed and will be shipped soon.
        </p>
      </div>

      {/* Order Details Card */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-6">
        <div className="p-6 bg-gray-50 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-sm text-gray-600">Order Number</p>
              <p className="text-xl font-semibold text-gray-900">{order.order_number}</p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-sm text-gray-600">Order Date</p>
              <p className="text-gray-900">
                {new Date(order.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Status */}
          <div className="mb-6">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                {order.order_status.charAt(0).toUpperCase() + order.order_status.slice(1)}
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                {order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
              </span>
            </div>
          </div>

          {/* Order Items */}
          <div className="mb-6">
            <h3 className="font-medium text-gray-900 mb-3">Order Items</h3>
            <div className="space-y-3">
              {order.items?.map((item, index) => (
                <div key={index} className="flex justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="text-gray-900">{item.product_name}</p>
                    {item.variant_details && (
                      <p className="text-sm text-gray-500">{item.variant_details}</p>
                    )}
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-gray-900 font-medium">
                    LKR {Number(item.line_total).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="border-t border-gray-200 pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="text-gray-900">LKR {Number(order.subtotal).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Shipping</span>
              <span className={Number(order.shipping_cost) === 0 ? 'text-green-600' : 'text-gray-900'}>
                {Number(order.shipping_cost) === 0 ? 'Free' : `LKR ${Number(order.shipping_cost).toLocaleString()}`}
              </span>
            </div>
            <div className="flex justify-between text-base font-semibold pt-2 border-t border-gray-200">
              <span className="text-gray-900">Total</span>
              <span className="text-gray-900">LKR {Number(order.grand_total).toLocaleString()}</span>
            </div>
            <div className="text-xs text-gray-500 text-right">
              Paid: SGD {Number(order.grand_total_sgd).toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Shipping Address */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h3 className="font-medium text-gray-900 mb-3">Shipping Address</h3>
        <div className="text-gray-600">
          <p className="font-medium text-gray-900">{order.shipping_full_name}</p>
          <p>{order.shipping_address_line1}</p>
          {order.shipping_address_line2 && <p>{order.shipping_address_line2}</p>}
          <p>
            {order.shipping_city}, {order.shipping_state} {order.shipping_postal_code}
          </p>
          <p>{order.shipping_country}</p>
          <p className="mt-2">{order.shipping_phone}</p>
        </div>
      </div>

      {/* What's Next */}
      <div className="bg-pink-50 rounded-xl p-6 mb-8">
        <h3 className="font-medium text-gray-900 mb-3">What&apos;s Next?</h3>
        <ul className="space-y-2 text-sm text-gray-600">
          <li className="flex items-start gap-2">
            <svg className="w-5 h-5 text-pink-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span>You will receive an order confirmation email shortly.</span>
          </li>
          <li className="flex items-start gap-2">
            <svg className="w-5 h-5 text-pink-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <span>We&apos;ll send you a shipping confirmation with tracking details once your order ships.</span>
          </li>
          <li className="flex items-start gap-2">
            <svg className="w-5 h-5 text-pink-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Have questions? Contact us at support@nadzbeauty.com</span>
          </li>
        </ul>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          href="/account/orders"
          className="px-8 py-3 border border-pink-600 text-pink-600 font-medium rounded-lg hover:bg-pink-50 transition-colors text-center"
        >
          View All Orders
        </Link>
        <Link
          href="/shop"
          className="px-8 py-3 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 transition-colors text-center"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  )
}

export default function OrderConfirmationPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Suspense
          fallback={
            <div className="flex items-center justify-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-600 border-t-transparent" />
            </div>
          }
        >
          <OrderConfirmationContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  )
}
