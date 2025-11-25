'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/lib/stores/authStore'

interface InventorySummary {
  total_products: number
  total_variants: number
  total_stock_units: number
  total_stock_value: number
  low_stock_count: number
  out_of_stock_count: number
}

interface InventoryItem {
  variant_id: number
  sku: string
  stock_quantity: number
  low_stock_threshold: number
  price: number
  cost_price: number | null
  updated_at: string
  product_id: number
  product_name: string
  category_name: string
  brand_name: string
  stock_status: 'in_stock' | 'low_stock' | 'out_of_stock'
}

interface InventoryMovement {
  id: number
  variant_id: number
  movement_type: string
  quantity_change: number
  quantity_before: number
  quantity_after: number
  reference_type: string | null
  reference_id: number | null
  reason: string | null
  created_at: string
  product_name: string
  variant_sku: string
  admin_name: string | null
}

interface Category {
  id: number
  name: string
}

interface Brand {
  id: number
  name: string
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

type TabType = 'overview' | 'items' | 'movements' | 'adjustments'
type StockStatus = 'all' | 'in_stock' | 'low_stock' | 'out_of_stock'

export default function InventoryPage() {
  const { token, admin } = useAuthStore()
  const [activeTab, setActiveTab] = useState<TabType>('overview')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Summary data
  const [summary, setSummary] = useState<InventorySummary | null>(null)
  const [lowStockItems, setLowStockItems] = useState<InventoryItem[]>([])

  // Items data
  const [items, setItems] = useState<InventoryItem[]>([])
  const [itemsTotal, setItemsTotal] = useState(0)
  const [itemsPage, setItemsPage] = useState(1)

  // Movements data
  const [movements, setMovements] = useState<InventoryMovement[]>([])
  const [movementsTotal, setMovementsTotal] = useState(0)
  const [movementsPage, setMovementsPage] = useState(1)

  // Filters
  const [categories, setCategories] = useState<Category[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [selectedBrand, setSelectedBrand] = useState<string>('')
  const [stockStatus, setStockStatus] = useState<StockStatus>('all')
  const [movementType, setMovementType] = useState<string>('')

  // Adjustment modal
  const [showAdjustmentModal, setShowAdjustmentModal] = useState(false)
  const [adjustmentItem, setAdjustmentItem] = useState<InventoryItem | null>(null)
  const [adjustmentForm, setAdjustmentForm] = useState({
    adjustment_type: 'restock',
    quantity_change: 0,
    reason: ''
  })

  const itemsPerPage = 20

  // Fetch summary and low stock items
  const fetchSummary = async () => {
    try {
      const [summaryRes, lowStockRes] = await Promise.all([
        fetch(`${API_URL}/admin/inventory/summary`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${API_URL}/admin/inventory/low-stock?limit=10`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ])

      const summaryData = await summaryRes.json()
      const lowStockData = await lowStockRes.json()

      if (summaryData.success) {
        setSummary(summaryData.data)
      }

      if (lowStockData.success) {
        // low-stock endpoint returns { items, count }
        setLowStockItems(lowStockData.data.items || [])
      }
    } catch (err: any) {
      setError(err.message)
    }
  }

  // Fetch inventory items
  const fetchItems = async () => {
    try {
      const params = new URLSearchParams({
        page: itemsPage.toString(),
        limit: itemsPerPage.toString(),
        stock_status: stockStatus
      })

      if (searchTerm) params.append('search', searchTerm)
      if (selectedCategory) params.append('category_id', selectedCategory)
      if (selectedBrand) params.append('brand_id', selectedBrand)

      const response = await fetch(`${API_URL}/admin/inventory/items?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      const data = await response.json()

      if (data.success) {
        setItems(data.data.items)
        setItemsTotal(data.data.total)
      }
    } catch (err: any) {
      setError(err.message)
    }
  }

  // Fetch movements
  const fetchMovements = async () => {
    try {
      const params = new URLSearchParams({
        page: movementsPage.toString(),
        limit: itemsPerPage.toString()
      })

      if (movementType) params.append('movement_type', movementType)

      const response = await fetch(`${API_URL}/admin/inventory/movements?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      const data = await response.json()

      if (data.success) {
        setMovements(data.data.movements)
        setMovementsTotal(data.data.total)
      }
    } catch (err: any) {
      setError(err.message)
    }
  }

  // Fetch filter options
  const fetchFilters = async () => {
    try {
      const [catRes, brandRes] = await Promise.all([
        fetch(`${API_URL}/admin/categories`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${API_URL}/admin/brands`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ])

      const catData = await catRes.json()
      const brandData = await brandRes.json()

      if (catData.success) setCategories(catData.data)
      if (brandData.success) setBrands(brandData.data)
    } catch (err) {
      console.error('Failed to fetch filters:', err)
    }
  }

  // Initial load
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      await Promise.all([fetchSummary(), fetchFilters()])
      setLoading(false)
    }
    loadData()
  }, [])

  // Load tab-specific data
  useEffect(() => {
    if (activeTab === 'items') {
      fetchItems()
    } else if (activeTab === 'movements') {
      fetchMovements()
    }
  }, [activeTab, itemsPage, movementsPage, searchTerm, selectedCategory, selectedBrand, stockStatus, movementType])

  // Handle stock adjustment
  const handleOpenAdjustment = (item: InventoryItem) => {
    setAdjustmentItem(item)
    setAdjustmentForm({
      adjustment_type: 'restock',
      quantity_change: 0,
      reason: ''
    })
    setShowAdjustmentModal(true)
  }

  const handleSubmitAdjustment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!adjustmentItem) return

    setError(null)

    try {
      const response = await fetch(`${API_URL}/admin/inventory/adjustments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          variant_id: adjustmentItem.variant_id,
          adjustment_type: adjustmentForm.adjustment_type,
          quantity_change: adjustmentForm.quantity_change,
          reason: adjustmentForm.reason
        })
      })

      const data = await response.json()

      if (data.success) {
        setSuccess(`Stock adjusted successfully. New quantity: ${adjustmentItem.stock_quantity + adjustmentForm.quantity_change}`)
        setShowAdjustmentModal(false)
        // Refresh data
        fetchItems()
        fetchSummary()
      } else {
        setError(data.error || 'Failed to adjust stock')
      }
    } catch (err: any) {
      setError(err.message)
    }
  }

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  // Format date
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-LK', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Get stock status badge
  const getStockBadge = (status: string) => {
    const badges: Record<string, string> = {
      in_stock: 'bg-green-100 text-green-800',
      low_stock: 'bg-yellow-100 text-yellow-800',
      out_of_stock: 'bg-red-100 text-red-800'
    }
    const labels: Record<string, string> = {
      in_stock: 'In Stock',
      low_stock: 'Low Stock',
      out_of_stock: 'Out of Stock'
    }
    return (
      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${badges[status] || 'bg-gray-100'}`}>
        {labels[status] || status}
      </span>
    )
  }

  // Get movement type badge
  const getMovementBadge = (type: string) => {
    const badges: Record<string, string> = {
      order: 'bg-blue-100 text-blue-800',
      order_cancel: 'bg-orange-100 text-orange-800',
      adjustment: 'bg-purple-100 text-purple-800',
      damage: 'bg-red-100 text-red-800',
      restock: 'bg-green-100 text-green-800',
      return: 'bg-cyan-100 text-cyan-800',
      correction: 'bg-gray-100 text-gray-800'
    }
    return (
      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${badges[type] || 'bg-gray-100'}`}>
        {type.replace('_', ' ').toUpperCase()}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-600">Loading inventory...</p>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Inventory Management</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded mb-4">
          {error}
          <button onClick={() => setError(null)} className="float-right">&times;</button>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded mb-4">
          {success}
          <button onClick={() => setSuccess(null)} className="float-right">&times;</button>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'items', label: 'Inventory Items' },
            { id: 'movements', label: 'Stock Movements' },
            { id: 'adjustments', label: 'Adjustments' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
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
      {activeTab === 'overview' && summary && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-sm font-medium text-gray-500">Total Products</div>
              <div className="mt-2 text-3xl font-bold text-gray-900">{summary.total_products}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-sm font-medium text-gray-500">Total Variants</div>
              <div className="mt-2 text-3xl font-bold text-gray-900">{summary.total_variants}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-sm font-medium text-gray-500">Total Stock Units</div>
              <div className="mt-2 text-3xl font-bold text-gray-900">{summary.total_stock_units.toLocaleString()}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-sm font-medium text-gray-500">Stock Value</div>
              <div className="mt-2 text-3xl font-bold text-gray-900">{formatCurrency(summary.total_stock_value)}</div>
            </div>
          </div>

          {/* Alert Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-8 w-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-yellow-800">Low Stock Alerts</h3>
                  <p className="text-2xl font-bold text-yellow-900">{summary.low_stock_count} items</p>
                </div>
              </div>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-red-800">Out of Stock</h3>
                  <p className="text-2xl font-bold text-red-900">{summary.out_of_stock_count} items</p>
                </div>
              </div>
            </div>
          </div>

          {/* Low Stock Items Table */}
          {lowStockItems.length > 0 && (
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">Low Stock Items</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">SKU</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Threshold</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {lowStockItems.map((item) => (
                      <tr key={item.variant_id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{item.product_name}</div>
                          <div className="text-sm text-gray-500">{item.brand_name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.sku}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`font-semibold ${item.stock_quantity === 0 ? 'text-red-600' : 'text-yellow-600'}`}>
                            {item.stock_quantity}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.low_stock_threshold}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <button
                            onClick={() => handleOpenAdjustment(item)}
                            className="text-pink-600 hover:text-pink-900 text-sm font-medium"
                          >
                            Adjust Stock
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Items Tab */}
      {activeTab === 'items' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="bg-white rounded-lg shadow p-4">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <input
                type="text"
                placeholder="Search products or SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
              />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
              >
                <option value="">All Brands</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>{brand.name}</option>
                ))}
              </select>
              <select
                value={stockStatus}
                onChange={(e) => setStockStatus(e.target.value as StockStatus)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
              >
                <option value="all">All Stock Status</option>
                <option value="in_stock">In Stock</option>
                <option value="low_stock">Low Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
              <button
                onClick={() => {
                  setSearchTerm('')
                  setSelectedCategory('')
                  setSelectedBrand('')
                  setStockStatus('all')
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* Items Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">SKU</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                      No inventory items found
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item.variant_id}>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{item.product_name}</div>
                        <div className="text-sm text-gray-500">{item.brand_name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.sku}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.category_name}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`font-semibold ${
                          item.stock_quantity === 0 ? 'text-red-600' :
                          item.stock_quantity <= item.low_stock_threshold ? 'text-yellow-600' :
                          'text-green-600'
                        }`}>
                          {item.stock_quantity}
                        </span>
                        <span className="text-gray-400 text-xs ml-1">(min: {item.low_stock_threshold})</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStockBadge(item.stock_status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(item.price)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          onClick={() => handleOpenAdjustment(item)}
                          className="text-pink-600 hover:text-pink-900 text-sm font-medium"
                        >
                          Adjust
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Pagination */}
            {itemsTotal > itemsPerPage && (
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  Showing {((itemsPage - 1) * itemsPerPage) + 1} to {Math.min(itemsPage * itemsPerPage, itemsTotal)} of {itemsTotal} items
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setItemsPage(p => Math.max(1, p - 1))}
                    disabled={itemsPage === 1}
                    className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setItemsPage(p => p + 1)}
                    disabled={itemsPage * itemsPerPage >= itemsTotal}
                    className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Movements Tab */}
      {activeTab === 'movements' && (
        <div className="space-y-4">
          {/* Filter */}
          <div className="bg-white rounded-lg shadow p-4">
            <select
              value={movementType}
              onChange={(e) => setMovementType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
            >
              <option value="">All Movement Types</option>
              <option value="order">Orders</option>
              <option value="order_cancel">Order Cancellations</option>
              <option value="adjustment">Adjustments</option>
              <option value="restock">Restocks</option>
              <option value="damage">Damage</option>
              <option value="return">Returns</option>
              <option value="correction">Corrections</option>
            </select>
          </div>

          {/* Movements Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Change</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Before</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">After</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {movements.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                      No movements found
                    </td>
                  </tr>
                ) : (
                  movements.map((movement) => (
                    <tr key={movement.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(movement.created_at)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{movement.product_name}</div>
                        <div className="text-sm text-gray-500">{movement.variant_sku}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getMovementBadge(movement.movement_type)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`font-semibold ${movement.quantity_change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {movement.quantity_change > 0 ? '+' : ''}{movement.quantity_change}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {movement.quantity_before}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {movement.quantity_after}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                        {movement.reason || '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Pagination */}
            {movementsTotal > itemsPerPage && (
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  Showing {((movementsPage - 1) * itemsPerPage) + 1} to {Math.min(movementsPage * itemsPerPage, movementsTotal)} of {movementsTotal} movements
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setMovementsPage(p => Math.max(1, p - 1))}
                    disabled={movementsPage === 1}
                    className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setMovementsPage(p => p + 1)}
                    disabled={movementsPage * itemsPerPage >= movementsTotal}
                    className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Adjustments Tab */}
      {activeTab === 'adjustments' && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-center py-8">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">Stock Adjustments</h3>
            <p className="mt-1 text-sm text-gray-500">
              Use the &quot;Adjust&quot; button on inventory items to create stock adjustments.
            </p>
            <p className="mt-1 text-sm text-gray-500">
              All adjustments are logged in the Stock Movements tab.
            </p>
          </div>
        </div>
      )}

      {/* Adjustment Modal */}
      {showAdjustmentModal && adjustmentItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Adjust Stock</h2>

            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-500">Product</div>
              <div className="font-medium">{adjustmentItem.product_name}</div>
              <div className="text-sm text-gray-500">SKU: {adjustmentItem.sku}</div>
              <div className="text-sm text-gray-500">Current Stock: <span className="font-semibold">{adjustmentItem.stock_quantity}</span></div>
            </div>

            <form onSubmit={handleSubmitAdjustment}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Adjustment Type *
                  </label>
                  <select
                    required
                    value={adjustmentForm.adjustment_type}
                    onChange={(e) => setAdjustmentForm({ ...adjustmentForm, adjustment_type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                  >
                    <option value="restock">Restock / Purchase</option>
                    <option value="recount">Physical Recount</option>
                    <option value="damage">Damaged Goods</option>
                    <option value="loss">Loss/Shrinkage</option>
                    <option value="found">Found Stock</option>
                    <option value="expired">Expired</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity Change *
                  </label>
                  <input
                    type="number"
                    required
                    value={adjustmentForm.quantity_change}
                    onChange={(e) => setAdjustmentForm({ ...adjustmentForm, quantity_change: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                    placeholder="e.g., -5 to remove, +10 to add"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Use negative numbers to reduce stock, positive to increase
                  </p>
                  {adjustmentForm.quantity_change !== 0 && (
                    <p className="mt-1 text-sm">
                      New stock will be: <span className="font-semibold">{adjustmentItem.stock_quantity + adjustmentForm.quantity_change}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reason *
                  </label>
                  <textarea
                    required
                    value={adjustmentForm.reason}
                    onChange={(e) => setAdjustmentForm({ ...adjustmentForm, reason: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                    placeholder="Describe why this adjustment is being made..."
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAdjustmentModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adjustmentForm.quantity_change === 0 || (adjustmentItem.stock_quantity + adjustmentForm.quantity_change) < 0}
                  className="px-4 py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Apply Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
