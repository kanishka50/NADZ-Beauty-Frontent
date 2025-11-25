'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/stores/authStore'
import Link from 'next/link'

interface OrderItem {
  id: number
  product_name: string
  product_sku: string
  variant_details: string | null
  quantity: number
  unit_price: number
  line_total: number
  thumbnail_url: string | null
}

interface Order {
  id: number
  order_number: string
  customer_name: string
  customer_email: string
  customer_phone: string
  shipping_full_name: string
  shipping_phone: string
  shipping_address_line1: string
  shipping_address_line2: string | null
  shipping_city: string
  shipping_state: string
  shipping_postal_code: string
  shipping_country: string
  subtotal: number
  shipping_cost: number
  discount_amount: number
  grand_total: number
  grand_total_sgd: number
  order_status: string
  payment_status: string
  payment_method: string
  stripe_payment_intent_id: string | null
  tracking_number: string | null
  carrier: string | null
  customer_notes: string | null
  admin_notes: string | null
  created_at: string
  paid_at: string | null
  processing_at: string | null
  shipped_at: string | null
  delivered_at: string | null
  cancelled_at: string | null
}

export default function AdminOrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { token } = useAuthStore()
  const [order, setOrder] = useState<Order | null>(null)
  const [items, setItems] = useState<OrderItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)

  // Update form state
  const [newStatus, setNewStatus] = useState('')
  const [newPaymentStatus, setNewPaymentStatus] = useState('')
  const [trackingNumber, setTrackingNumber] = useState('')
  const [carrier, setCarrier] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (params.id) {
      fetchOrderDetails()
    }
  }, [params.id, token])

  const fetchOrderDetails = async () => {
    if (!token || !params.id) return

    setIsLoading(true)
    setError(null)

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
      const response = await fetch(`${baseUrl}/admin/orders/${params.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      const data = await response.json()
      if (data.success) {
        setOrder(data.data.order)
        setItems(data.data.items)
        setNewStatus(data.data.order.order_status)
        setNewPaymentStatus(data.data.order.payment_status)
        setTrackingNumber(data.data.order.tracking_number || '')
        setCarrier(data.data.order.carrier || '')
      } else {
        setError(data.error || 'Failed to fetch order details')
      }
    } catch (err) {
      console.error('Error fetching order:', err)
      setError('Failed to fetch order details')
    } finally {
      setIsLoading(false)
    }
  }

  const updateOrderStatus = async () => {
    if (!token || !order) return

    setIsUpdating(true)

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
      const response = await fetch(`${baseUrl}/admin/orders/${order.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          status: newStatus,
          tracking_number: trackingNumber || null,
          carrier: carrier || null,
          notes: notes || null
        })
      })

      const data = await response.json()
      if (data.success) {
        fetchOrderDetails()
        setNotes('')
        alert('Order status updated successfully')
      } else {
        alert(data.error || 'Failed to update order status')
      }
    } catch (err) {
      console.error('Error updating order:', err)
      alert('Failed to update order status')
    } finally {
      setIsUpdating(false)
    }
  }

  const updatePaymentStatus = async () => {
    if (!token || !order) return

    setIsUpdating(true)

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
      const response = await fetch(`${baseUrl}/admin/orders/${order.id}/payment-status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          payment_status: newPaymentStatus,
          notes: notes || null
        })
      })

      const data = await response.json()
      if (data.success) {
        fetchOrderDetails()
        setNotes('')
        alert('Payment status updated successfully')
      } else {
        alert(data.error || 'Failed to update payment status')
      }
    } catch (err) {
      console.error('Error updating payment:', err)
      alert('Failed to update payment status')
    } finally {
      setIsUpdating(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return `LKR ${Number(amount).toLocaleString()}`
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      paid: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
      refunded: 'bg-gray-100 text-gray-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-600 border-t-transparent" />
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-800 mb-4">{error || 'Order not found'}</p>
        <Link href="/admin/orders" className="text-pink-600 hover:text-pink-700">
          Back to Orders
        </Link>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Order {order.order_number}</h1>
            <p className="text-sm text-gray-500">
              Placed on {new Date(order.created_at).toLocaleString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(order.order_status)}`}>
            {order.order_status}
          </span>
          <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(order.payment_status)}`}>
            {order.payment_status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Order Items</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {items.map((item) => (
                <div key={item.id} className="p-4 flex gap-4">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0">
                    {item.thumbnail_url ? (
                      <img
                        src={item.thumbnail_url}
                        alt={item.product_name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.product_name}</p>
                    {item.variant_details && (
                      <p className="text-sm text-gray-500">{item.variant_details}</p>
                    )}
                    <p className="text-sm text-gray-500">SKU: {item.product_sku}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{formatCurrency(item.line_total)}</p>
                    <p className="text-sm text-gray-500">
                      {item.quantity} x {formatCurrency(item.unit_price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-6 bg-gray-50 border-t border-gray-200 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span className="text-gray-900">{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Shipping</span>
                <span className={Number(order.shipping_cost) === 0 ? 'text-green-600' : 'text-gray-900'}>
                  {Number(order.shipping_cost) === 0 ? 'Free' : formatCurrency(order.shipping_cost)}
                </span>
              </div>
              {Number(order.discount_amount) > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Discount</span>
                  <span className="text-green-600">-{formatCurrency(order.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold pt-2 border-t border-gray-200">
                <span className="text-gray-900">Total</span>
                <span className="text-gray-900">{formatCurrency(order.grand_total)}</span>
              </div>
              <div className="text-xs text-gray-500 text-right">
                Paid: SGD {Number(order.grand_total_sgd).toFixed(2)}
              </div>
            </div>
          </div>

          {/* Customer & Shipping Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Customer Info */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Customer</h3>
              <div className="space-y-2 text-sm">
                <p className="font-medium text-gray-900">{order.customer_name}</p>
                <p className="text-gray-600">{order.customer_email}</p>
                {order.customer_phone && <p className="text-gray-600">{order.customer_phone}</p>}
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Shipping Address</h3>
              <div className="space-y-1 text-sm text-gray-600">
                <p className="font-medium text-gray-900">{order.shipping_full_name}</p>
                <p>{order.shipping_address_line1}</p>
                {order.shipping_address_line2 && <p>{order.shipping_address_line2}</p>}
                <p>
                  {order.shipping_city}, {order.shipping_state} {order.shipping_postal_code}
                </p>
                <p>{order.shipping_country}</p>
                <p className="pt-2">{order.shipping_phone}</p>
              </div>
            </div>
          </div>

          {/* Notes */}
          {(order.customer_notes || order.admin_notes) && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Notes</h3>
              {order.customer_notes && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-1">Customer Notes:</p>
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">{order.customer_notes}</p>
                </div>
              )}
              {order.admin_notes && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Admin Notes:</p>
                  <pre className="text-sm text-gray-600 bg-gray-50 p-3 rounded whitespace-pre-wrap">
                    {order.admin_notes}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar - Update Status */}
        <div className="space-y-6">
          {/* Update Order Status */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Update Order Status</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Order Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {newStatus === 'shipped' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Carrier
                    </label>
                    <input
                      type="text"
                      value={carrier}
                      onChange={(e) => setCarrier(e.target.value)}
                      placeholder="e.g., FedEx, DHL"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tracking Number
                    </label>
                    <input
                      type="text"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      placeholder="Enter tracking number"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes (optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Add a note about this update..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                />
              </div>

              <button
                onClick={updateOrderStatus}
                disabled={isUpdating || newStatus === order.order_status}
                className="w-full py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUpdating ? 'Updating...' : 'Update Order Status'}
              </button>
            </div>
          </div>

          {/* Update Payment Status */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Update Payment Status</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Status
                </label>
                <select
                  value={newPaymentStatus}
                  onChange={(e) => setNewPaymentStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                >
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>

              <button
                onClick={updatePaymentStatus}
                disabled={isUpdating || newPaymentStatus === order.payment_status}
                className="w-full py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUpdating ? 'Updating...' : 'Update Payment Status'}
              </button>
            </div>
          </div>

          {/* Order Timeline */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Timeline</h3>
            <div className="space-y-4">
              <TimelineItem
                label="Order Placed"
                date={order.created_at}
                isCompleted={true}
              />
              {order.paid_at && (
                <TimelineItem
                  label="Payment Received"
                  date={order.paid_at}
                  isCompleted={true}
                />
              )}
              {order.processing_at && (
                <TimelineItem
                  label="Processing Started"
                  date={order.processing_at}
                  isCompleted={true}
                />
              )}
              {order.shipped_at && (
                <TimelineItem
                  label="Shipped"
                  date={order.shipped_at}
                  isCompleted={true}
                  extra={
                    order.tracking_number ? (
                      <p className="text-xs text-gray-500">
                        {order.carrier}: {order.tracking_number}
                      </p>
                    ) : null
                  }
                />
              )}
              {order.delivered_at && (
                <TimelineItem
                  label="Delivered"
                  date={order.delivered_at}
                  isCompleted={true}
                />
              )}
              {order.cancelled_at && (
                <TimelineItem
                  label="Cancelled"
                  date={order.cancelled_at}
                  isCompleted={true}
                  variant="error"
                />
              )}
            </div>
          </div>

          {/* Payment Info */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Payment Information</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Method</span>
                <span className="text-gray-900 capitalize">{order.payment_method}</span>
              </div>
              {order.stripe_payment_intent_id && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Stripe ID</span>
                  <span className="text-gray-900 text-xs font-mono">
                    {order.stripe_payment_intent_id.slice(0, 20)}...
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function TimelineItem({
  label,
  date,
  isCompleted,
  variant = 'default',
  extra
}: {
  label: string
  date: string
  isCompleted: boolean
  variant?: 'default' | 'error'
  extra?: React.ReactNode
}) {
  return (
    <div className="flex gap-3">
      <div className={`w-3 h-3 rounded-full mt-1 ${
        variant === 'error'
          ? 'bg-red-500'
          : isCompleted
            ? 'bg-green-500'
            : 'bg-gray-300'
      }`} />
      <div>
        <p className={`text-sm font-medium ${
          variant === 'error' ? 'text-red-700' : 'text-gray-900'
        }`}>
          {label}
        </p>
        <p className="text-xs text-gray-500">
          {new Date(date).toLocaleString()}
        </p>
        {extra}
      </div>
    </div>
  )
}
