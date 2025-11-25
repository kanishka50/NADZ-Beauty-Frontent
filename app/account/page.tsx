'use client'

import Link from 'next/link'
import { useCustomerAuthStore } from '@/lib/stores/customerAuthStore'
import { useWishlistStore } from '@/lib/stores/wishlistStore'
import { useEffect, useState } from 'react'

interface OrderSummary {
  total: number
  pending: number
  delivered: number
}

export default function AccountDashboardPage() {
  const { customer, token } = useCustomerAuthStore()
  const { itemCount: wishlistCount } = useWishlistStore()
  const [orderSummary, setOrderSummary] = useState<OrderSummary>({ total: 0, pending: 0, delivered: 0 })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (token) {
      fetchOrderSummary()
    }
  }, [token])

  const fetchOrderSummary = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/customer/profile/orders?limit=100`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      )
      const data = await response.json()
      if (data.success && data.data.orders) {
        const orders = data.data.orders
        setOrderSummary({
          total: orders.length,
          pending: orders.filter((o: any) => ['pending', 'processing', 'shipped'].includes(o.order_status)).length,
          delivered: orders.filter((o: any) => o.order_status === 'delivered').length
        })
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-serif font-bold text-gray-900 mb-6">My Account</h1>

      {/* Welcome Card */}
      <div className="bg-gradient-to-r from-pink-500 to-pink-600 rounded-xl p-6 text-white mb-6">
        <h2 className="text-xl font-semibold mb-2">Welcome back, {customer?.full_name?.split(' ')[0]}!</h2>
        <p className="text-pink-100">
          Manage your profile, view orders, and update your preferences all in one place.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-gray-600 mb-1">Total Orders</p>
          <p className="text-2xl font-bold text-gray-900">
            {isLoading ? '-' : orderSummary.total}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-gray-600 mb-1">In Progress</p>
          <p className="text-2xl font-bold text-blue-600">
            {isLoading ? '-' : orderSummary.pending}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-gray-600 mb-1">Delivered</p>
          <p className="text-2xl font-bold text-green-600">
            {isLoading ? '-' : orderSummary.delivered}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-gray-600 mb-1">Wishlist</p>
          <p className="text-2xl font-bold text-pink-600">{wishlistCount}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link
          href="/account/profile"
          className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center group-hover:bg-pink-200 transition-colors">
              <svg className="w-6 h-6 text-pink-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-gray-900">Edit Profile</p>
              <p className="text-sm text-gray-500">Update your personal info</p>
            </div>
          </div>
        </Link>

        <Link
          href="/account/orders"
          className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
              <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-gray-900">View Orders</p>
              <p className="text-sm text-gray-500">Track your purchases</p>
            </div>
          </div>
        </Link>

        <Link
          href="/account/addresses"
          className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-200 transition-colors">
              <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-gray-900">Manage Addresses</p>
              <p className="text-sm text-gray-500">Add or edit addresses</p>
            </div>
          </div>
        </Link>

        <Link
          href="/account/wishlist"
          className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center group-hover:bg-red-200 transition-colors">
              <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-gray-900">Wishlist</p>
              <p className="text-sm text-gray-500">{wishlistCount} saved items</p>
            </div>
          </div>
        </Link>

        <Link
          href="/account/settings"
          className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200 transition-colors">
              <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-gray-900">Change Password</p>
              <p className="text-sm text-gray-500">Update your security</p>
            </div>
          </div>
        </Link>

        <Link
          href="/shop"
          className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center group-hover:bg-yellow-200 transition-colors">
              <svg className="w-6 h-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-gray-900">Continue Shopping</p>
              <p className="text-sm text-gray-500">Browse our products</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Account Info */}
      <div className="mt-8 bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-gray-600 mb-1">Full Name</p>
            <p className="font-medium text-gray-900">{customer?.full_name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Email Address</p>
            <p className="font-medium text-gray-900">{customer?.email}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Phone Number</p>
            <p className="font-medium text-gray-900">{customer?.phone || 'Not provided'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Member Since</p>
            <p className="font-medium text-gray-900">
              {customer?.created_at ? new Date(customer.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              }) : '-'}
            </p>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-gray-200">
          <Link href="/account/profile" className="text-pink-600 hover:text-pink-700 font-medium text-sm">
            Edit Profile Information
          </Link>
        </div>
      </div>
    </div>
  )
}
