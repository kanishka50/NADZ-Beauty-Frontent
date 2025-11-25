'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/lib/stores/authStore'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

interface ExchangeRates {
  lkr_to_sgd: number
  sgd_to_lkr: number
  updated_at: string
}

export default function SettingsPage() {
  const { token } = useAuthStore()
  const [rates, setRates] = useState<ExchangeRates | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Form state
  const [lkrToSgdRate, setLkrToSgdRate] = useState('')

  // Fetch current exchange rates
  useEffect(() => {
    const fetchRates = async () => {
      try {
        const response = await fetch(`${API_URL}/admin/currency/rates`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const data = await response.json()
        if (response.ok && data.success) {
          setRates(data.data)
          setLkrToSgdRate(data.data.lkr_to_sgd.toString())
        } else {
          setError(data.error || 'Failed to fetch exchange rates')
        }
      } catch (err) {
        setError('Failed to fetch exchange rates')
      } finally {
        setLoading(false)
      }
    }

    if (token) {
      fetchRates()
    }
  }, [token])

  const handleUpdateRate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setSaving(true)

    try {
      const response = await fetch(`${API_URL}/admin/currency/update-rate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          lkr_to_sgd_rate: parseFloat(lkrToSgdRate),
        }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setRates(data.data)
        setSuccess('Exchange rate updated successfully!')
        setTimeout(() => setSuccess(null), 3000)
      } else {
        setError(data.error || 'Failed to update exchange rate')
      }
    } catch (err) {
      setError('Failed to update exchange rate')
    } finally {
      setSaving(false)
    }
  }

  // Calculate reverse rate for display
  const calculateSgdToLkr = (rate: string) => {
    const numRate = parseFloat(rate)
    if (numRate > 0) {
      return (1 / numRate).toFixed(2)
    }
    return '0'
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-600">Loading settings...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
      </div>

      {/* Exchange Rate Settings */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Currency & Exchange Rate
        </h2>

        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Current Configuration</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Display Currency:</span>
              <span className="ml-2 font-semibold">LKR (Sri Lankan Rupee)</span>
            </div>
            <div>
              <span className="text-gray-500">Payment Currency:</span>
              <span className="ml-2 font-semibold">SGD (Singapore Dollar)</span>
            </div>
          </div>
          {rates && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">LKR to SGD Rate:</span>
                  <span className="ml-2 font-semibold">{rates.lkr_to_sgd}</span>
                </div>
                <div>
                  <span className="text-gray-500">SGD to LKR Rate:</span>
                  <span className="ml-2 font-semibold">{rates.sgd_to_lkr}</span>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Last updated: {new Date(rates.updated_at).toLocaleString()}
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
            {success}
          </div>
        )}

        <form onSubmit={handleUpdateRate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              LKR to SGD Exchange Rate
            </label>
            <p className="text-xs text-gray-500 mb-2">
              This is the rate used to convert prices from LKR to SGD for payment processing.
              Enter the value that 1 LKR equals in SGD.
            </p>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">1 LKR =</span>
                  <input
                    type="number"
                    step="0.000001"
                    min="0.000001"
                    value={lkrToSgdRate}
                    onChange={(e) => setLkrToSgdRate(e.target.value)}
                    className="w-full pl-20 pr-16 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                    placeholder="0.004"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">SGD</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="text-sm font-medium text-blue-800 mb-2">Preview</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-blue-600">1 LKR =</span>
                <span className="ml-2 font-semibold text-blue-800">{lkrToSgdRate || '0'} SGD</span>
              </div>
              <div>
                <span className="text-blue-600">1 SGD =</span>
                <span className="ml-2 font-semibold text-blue-800">{calculateSgdToLkr(lkrToSgdRate)} LKR</span>
              </div>
            </div>
            <div className="mt-2 pt-2 border-t border-blue-200">
              <p className="text-xs text-blue-600">
                Example: LKR 10,000 = SGD {(10000 * parseFloat(lkrToSgdRate || '0')).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving || !lkrToSgdRate}
              className="px-6 py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {saving ? 'Saving...' : 'Update Exchange Rate'}
            </button>
          </div>
        </form>
      </div>

      {/* How it Works Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          How Currency Works
        </h2>
        <div className="space-y-4 text-sm text-gray-600">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center text-pink-600 font-semibold text-xs">1</div>
            <div>
              <p className="font-medium text-gray-900">Products priced in LKR</p>
              <p>All product prices are set and displayed in Sri Lankan Rupees (LKR).</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center text-pink-600 font-semibold text-xs">2</div>
            <div>
              <p className="font-medium text-gray-900">Customer sees LKR prices</p>
              <p>Throughout the shopping experience, customers see prices in LKR.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center text-pink-600 font-semibold text-xs">3</div>
            <div>
              <p className="font-medium text-gray-900">Payment processed in SGD</p>
              <p>At checkout, the LKR total is converted to SGD using the exchange rate above. The customer pays in SGD via Stripe.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center text-pink-600 font-semibold text-xs">4</div>
            <div>
              <p className="font-medium text-gray-900">Order records both amounts</p>
              <p>Each order stores both the LKR total and the SGD amount paid, along with the exchange rate used at the time of purchase.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
