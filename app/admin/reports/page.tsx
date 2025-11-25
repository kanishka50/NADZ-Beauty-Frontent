'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/lib/stores/authStore'

interface SalesOverview {
  current: {
    total_revenue: number
    total_orders: number
    average_order_value: number
    total_items_sold: number
  }
  previous: {
    total_revenue: number
    total_orders: number
    average_order_value: number
    total_items_sold: number
  }
  percentageChange: {
    revenue: number
    orders: number
    average_order_value: number
  }
}

interface DailySales {
  date: string
  revenue: number
  orders: number
  items_sold: number
}

interface TopProduct {
  product_id: number
  product_name: string
  product_slug: string
  total_quantity: number
  total_revenue: number
  order_count: number
}

interface TopCategory {
  category_id: number
  category_name: string
  total_quantity: number
  total_revenue: number
  product_count: number
}

interface TopBrand {
  brand_id: number
  brand_name: string
  total_quantity: number
  total_revenue: number
  product_count: number
}

interface CustomerStats {
  total_customers: number
  new_customers: number
  returning_customers: number
  customers_with_orders: number
}

interface OrderStatusBreakdown {
  status: string
  count: number
  percentage: number
}

interface LowStockProduct {
  product_id: number
  product_name: string
  variant_id: number
  variant_sku: string
  variant_name: string
  stock_quantity: number
  low_stock_threshold: number
}

interface RecentOrder {
  id: number
  order_number: string
  customer_name: string
  grand_total: number
  order_status: string
  payment_status: string
  created_at: string
}

interface ReviewStats {
  total_reviews: number
  average_rating: number
  pending_reviews: number
  rating_distribution: { rating: number; count: number }[]
}

type Period = 'today' | 'yesterday' | '7days' | '30days' | '90days' | 'thisMonth' | 'lastMonth' | 'thisYear'

export default function ReportsPage() {
  const { token } = useAuthStore()
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

  const [period, setPeriod] = useState<Period>('30days')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Data states
  const [salesOverview, setSalesOverview] = useState<SalesOverview | null>(null)
  const [dailySales, setDailySales] = useState<DailySales[]>([])
  const [topProducts, setTopProducts] = useState<TopProduct[]>([])
  const [topCategories, setTopCategories] = useState<TopCategory[]>([])
  const [topBrands, setTopBrands] = useState<TopBrand[]>([])
  const [customerStats, setCustomerStats] = useState<CustomerStats | null>(null)
  const [orderStatus, setOrderStatus] = useState<OrderStatusBreakdown[]>([])
  const [lowStock, setLowStock] = useState<LowStockProduct[]>([])
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [reviewStats, setReviewStats] = useState<ReviewStats | null>(null)

  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'customers' | 'inventory'>('overview')

  useEffect(() => {
    fetchAnalytics()
  }, [period])

  const fetchAnalytics = async () => {
    setLoading(true)
    setError(null)

    try {
      const headers = { Authorization: `Bearer ${token}` }

      // Fetch all analytics data
      const [
        salesRes,
        dailyRes,
        productsRes,
        categoriesRes,
        brandsRes,
        customersRes,
        orderStatusRes,
        lowStockRes,
        recentOrdersRes,
        reviewsRes
      ] = await Promise.all([
        fetch(`${API_URL}/admin/analytics/sales/overview?period=${period}`, { headers }),
        fetch(`${API_URL}/admin/analytics/sales/daily?period=${period}`, { headers }),
        fetch(`${API_URL}/admin/analytics/products/top?period=${period}&limit=10`, { headers }),
        fetch(`${API_URL}/admin/analytics/categories/top?period=${period}&limit=10`, { headers }),
        fetch(`${API_URL}/admin/analytics/brands/top?period=${period}&limit=10`, { headers }),
        fetch(`${API_URL}/admin/analytics/customers?period=${period}`, { headers }),
        fetch(`${API_URL}/admin/analytics/orders/status?period=${period}`, { headers }),
        fetch(`${API_URL}/admin/analytics/inventory/low-stock?limit=10`, { headers }),
        fetch(`${API_URL}/admin/analytics/orders/recent?limit=10`, { headers }),
        fetch(`${API_URL}/admin/analytics/reviews?period=${period}`, { headers })
      ])

      const salesData = await salesRes.json()
      const dailyData = await dailyRes.json()
      const productsData = await productsRes.json()
      const categoriesData = await categoriesRes.json()
      const brandsData = await brandsRes.json()
      const customersData = await customersRes.json()
      const orderStatusData = await orderStatusRes.json()
      const lowStockData = await lowStockRes.json()
      const recentOrdersData = await recentOrdersRes.json()
      const reviewsData = await reviewsRes.json()

      if (salesData.success) setSalesOverview(salesData.data)
      if (dailyData.success) setDailySales(dailyData.data.sales)
      if (productsData.success) setTopProducts(productsData.data.products)
      if (categoriesData.success) setTopCategories(categoriesData.data.categories)
      if (brandsData.success) setTopBrands(brandsData.data.brands)
      if (customersData.success) setCustomerStats(customersData.data)
      if (orderStatusData.success) setOrderStatus(orderStatusData.data.breakdown)
      if (lowStockData.success) setLowStock(lowStockData.data.products)
      if (recentOrdersData.success) setRecentOrders(recentOrdersData.data.orders)
      if (reviewsData.success) setReviewStats(reviewsData.data)

    } catch (err) {
      setError('Failed to load analytics data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  const formatPercentage = (value: number) => {
    const sign = value >= 0 ? '+' : ''
    return `${sign}${value.toFixed(1)}%`
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const periodOptions: { value: Period; label: string }[] = [
    { value: 'today', label: 'Today' },
    { value: 'yesterday', label: 'Yesterday' },
    { value: '7days', label: 'Last 7 Days' },
    { value: '30days', label: 'Last 30 Days' },
    { value: '90days', label: 'Last 90 Days' },
    { value: 'thisMonth', label: 'This Month' },
    { value: 'lastMonth', label: 'Last Month' },
    { value: 'thisYear', label: 'This Year' }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        {error}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600 mt-1">Track your store performance</p>
        </div>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as Period)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
        >
          {periodOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'products', label: 'Products' },
            { id: 'customers', label: 'Customers' },
            { id: 'inventory', label: 'Inventory' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-pink-500 text-pink-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Sales Overview Cards */}
          {salesOverview && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm font-medium text-gray-500">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">
                  {formatCurrency(salesOverview.current.total_revenue)}
                </p>
                <p className={`text-sm mt-2 ${salesOverview.percentageChange.revenue >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatPercentage(salesOverview.percentageChange.revenue)} vs previous period
                </p>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm font-medium text-gray-500">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">
                  {salesOverview.current.total_orders}
                </p>
                <p className={`text-sm mt-2 ${salesOverview.percentageChange.orders >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatPercentage(salesOverview.percentageChange.orders)} vs previous period
                </p>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm font-medium text-gray-500">Average Order Value</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">
                  {formatCurrency(salesOverview.current.average_order_value)}
                </p>
                <p className={`text-sm mt-2 ${salesOverview.percentageChange.average_order_value >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatPercentage(salesOverview.percentageChange.average_order_value)} vs previous period
                </p>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <p className="text-sm font-medium text-gray-500">Items Sold</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">
                  {salesOverview.current.total_items_sold}
                </p>
                <p className="text-sm mt-2 text-gray-500">
                  Previous: {salesOverview.previous.total_items_sold}
                </p>
              </div>
            </div>
          )}

          {/* Daily Sales Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Sales</h3>
            {dailySales.length > 0 ? (
              <div className="overflow-x-auto">
                <div className="min-w-[600px]">
                  <div className="flex items-end h-64 gap-1">
                    {dailySales.map((day, index) => {
                      const maxRevenue = Math.max(...dailySales.map(d => d.revenue))
                      const height = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 0
                      return (
                        <div
                          key={index}
                          className="flex-1 flex flex-col items-center group"
                        >
                          <div className="relative w-full">
                            <div
                              className="bg-pink-500 hover:bg-pink-600 transition-colors rounded-t mx-auto"
                              style={{ height: `${height * 2}px`, maxWidth: '30px', minWidth: '8px' }}
                            ></div>
                            <div className="hidden group-hover:block absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs rounded px-2 py-1 whitespace-nowrap z-10">
                              {formatCurrency(day.revenue)}
                              <br />
                              {day.orders} orders
                            </div>
                          </div>
                          <span className="text-xs text-gray-500 mt-2 rotate-45 origin-left">
                            {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No sales data for this period</p>
            )}
          </div>

          {/* Order Status & Recent Orders */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Order Status Breakdown */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Status</h3>
              <div className="space-y-3">
                {orderStatus.map((status, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium capitalize ${getStatusColor(status.status)}`}>
                        {status.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-gray-900 font-medium">{status.count}</span>
                      <span className="text-gray-500 text-sm w-16 text-right">
                        {status.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
                {orderStatus.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No orders in this period</p>
                )}
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Orders</h3>
              <div className="space-y-3">
                {recentOrders.map(order => (
                  <div key={order.id} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                      <p className="font-medium text-gray-900">{order.order_number}</p>
                      <p className="text-sm text-gray-500">{order.customer_name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatCurrency(order.grand_total)}</p>
                      <span className={`text-xs px-2 py-0.5 rounded ${getStatusColor(order.order_status)}`}>
                        {order.order_status}
                      </span>
                    </div>
                  </div>
                ))}
                {recentOrders.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No recent orders</p>
                )}
              </div>
            </div>
          </div>

          {/* Reviews Stats */}
          {reviewStats && (
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Review Statistics</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-sm text-gray-500">Total Reviews</p>
                  <p className="text-2xl font-bold">{reviewStats.total_reviews}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Average Rating</p>
                  <p className="text-2xl font-bold">{reviewStats.average_rating.toFixed(1)} / 5</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Pending Approval</p>
                  <p className="text-2xl font-bold text-yellow-600">{reviewStats.pending_reviews}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-2">Rating Distribution</p>
                  {[5, 4, 3, 2, 1].map(rating => {
                    const data = reviewStats.rating_distribution.find(r => r.rating === rating)
                    const count = data?.count || 0
                    const total = reviewStats.total_reviews || 1
                    return (
                      <div key={rating} className="flex items-center gap-2 text-sm">
                        <span className="w-3">{rating}</span>
                        <div className="flex-1 h-2 bg-gray-200 rounded">
                          <div
                            className="h-2 bg-yellow-400 rounded"
                            style={{ width: `${(count / total) * 100}%` }}
                          ></div>
                        </div>
                        <span className="w-8 text-gray-500">{count}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          {/* Top Products */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Top Selling Products</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Qty Sold</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Revenue</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Orders</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {topProducts.map((product, index) => (
                    <tr key={product.product_id}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-gray-400 font-medium">#{index + 1}</span>
                          <span className="font-medium text-gray-900">{product.product_name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">{product.total_quantity}</td>
                      <td className="px-6 py-4 text-right font-medium">{formatCurrency(product.total_revenue)}</td>
                      <td className="px-6 py-4 text-right">{product.order_count}</td>
                    </tr>
                  ))}
                  {topProducts.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                        No product sales in this period
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Top Categories & Brands */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Categories */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="p-6 border-b">
                <h3 className="text-lg font-semibold text-gray-900">Top Categories</h3>
              </div>
              <div className="p-6 space-y-4">
                {topCategories.map((category, index) => (
                  <div key={category.category_id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </span>
                      <span className="font-medium">{category.category_name}</span>
                    </div>
                    <span className="font-medium">{formatCurrency(category.total_revenue)}</span>
                  </div>
                ))}
                {topCategories.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No category sales in this period</p>
                )}
              </div>
            </div>

            {/* Top Brands */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="p-6 border-b">
                <h3 className="text-lg font-semibold text-gray-900">Top Brands</h3>
              </div>
              <div className="p-6 space-y-4">
                {topBrands.map((brand, index) => (
                  <div key={brand.brand_id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </span>
                      <span className="font-medium">{brand.brand_name}</span>
                    </div>
                    <span className="font-medium">{formatCurrency(brand.total_revenue)}</span>
                  </div>
                ))}
                {topBrands.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No brand sales in this period</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Customers Tab */}
      {activeTab === 'customers' && customerStats && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm font-medium text-gray-500">Total Customers</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{customerStats.total_customers}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm font-medium text-gray-500">New Customers</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{customerStats.new_customers}</p>
              <p className="text-sm text-gray-500 mt-1">In selected period</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm font-medium text-gray-500">Customers with Orders</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">{customerStats.customers_with_orders}</p>
              <p className="text-sm text-gray-500 mt-1">In selected period</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm font-medium text-gray-500">Returning Customers</p>
              <p className="text-3xl font-bold text-purple-600 mt-2">{customerStats.returning_customers}</p>
              <p className="text-sm text-gray-500 mt-1">More than 1 order</p>
            </div>
          </div>

          {/* Customer Retention Visual */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Insights</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">Conversion Rate</h4>
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500"
                      style={{
                        width: `${customerStats.total_customers > 0
                          ? (customerStats.customers_with_orders / customerStats.total_customers) * 100
                          : 0}%`
                      }}
                    ></div>
                  </div>
                  <span className="font-medium">
                    {customerStats.total_customers > 0
                      ? ((customerStats.customers_with_orders / customerStats.total_customers) * 100).toFixed(1)
                      : 0}%
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">Customers who made a purchase</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">Retention Rate</h4>
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-purple-500"
                      style={{
                        width: `${customerStats.customers_with_orders > 0
                          ? (customerStats.returning_customers / customerStats.customers_with_orders) * 100
                          : 0}%`
                      }}
                    ></div>
                  </div>
                  <span className="font-medium">
                    {customerStats.customers_with_orders > 0
                      ? ((customerStats.returning_customers / customerStats.customers_with_orders) * 100).toFixed(1)
                      : 0}%
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">Customers who ordered more than once</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Inventory Tab */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Low Stock Alerts</h3>
              <p className="text-sm text-gray-500 mt-1">Products that need restocking</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Variant</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">SKU</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Stock</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Threshold</th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {lowStock.map(item => (
                    <tr key={item.variant_id}>
                      <td className="px-6 py-4 font-medium text-gray-900">{item.product_name}</td>
                      <td className="px-6 py-4 text-gray-500">{item.variant_name}</td>
                      <td className="px-6 py-4 text-gray-500 font-mono text-sm">{item.variant_sku}</td>
                      <td className="px-6 py-4 text-right">
                        <span className={`font-medium ${item.stock_quantity === 0 ? 'text-red-600' : 'text-yellow-600'}`}>
                          {item.stock_quantity}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-gray-500">{item.low_stock_threshold}</td>
                      <td className="px-6 py-4 text-center">
                        {item.stock_quantity === 0 ? (
                          <span className="px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-800">
                            Out of Stock
                          </span>
                        ) : (
                          <span className="px-2 py-1 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                            Low Stock
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {lowStock.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                        No low stock alerts - all products are well stocked!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
