import { create } from 'zustand'

export interface Address {
  id: number
  user_id: number
  address_type: 'shipping' | 'billing' | 'both'
  full_name: string
  phone: string
  address_line1: string
  address_line2: string | null
  city: string
  state: string
  postal_code: string
  country: string
  is_default: boolean
  created_at: string
  updated_at: string
}

export interface CheckoutSummary {
  items: any[]
  subtotal: number
  shipping_cost: number
  discount_amount: number
  grand_total: number
  exchange_rate: number
  grand_total_sgd: number
  display_currency: string
  payment_currency: string
}

export interface AppliedCoupon {
  id: number
  code: string
  description: string | null
  discount_type: 'percentage' | 'fixed'
  discount_value: number
  discount_amount: number
}

export interface OrderItem {
  id: number
  product_name: string
  product_sku: string
  variant_details: string | null
  quantity: number
  unit_price: number
  line_total: number
}

export interface Order {
  id: number
  order_number: string
  user_id: number
  shipping_full_name: string
  shipping_phone: string
  shipping_address_line1: string
  shipping_address_line2: string | null
  shipping_city: string
  shipping_state: string
  shipping_postal_code: string
  shipping_country: string
  payment_method: string
  subtotal: number
  shipping_cost: number
  grand_total: number
  exchange_rate_used: number
  grand_total_sgd: number
  order_status: string
  payment_status: string
  created_at: string
  items?: OrderItem[]
}

interface CheckoutState {
  // State
  step: 'address' | 'payment' | 'review' | 'processing' | 'complete'
  addresses: Address[]
  selectedAddressId: number | null
  newAddress: Partial<Address> | null
  summary: CheckoutSummary | null
  appliedCoupon: AppliedCoupon | null
  couponCode: string
  couponError: string | null
  couponLoading: boolean
  clientSecret: string | null
  paymentIntentId: string | null
  order: Order | null
  isLoading: boolean
  error: string | null

  // Actions
  fetchAddresses: () => Promise<void>
  fetchCheckoutSummary: () => Promise<void>
  applyCoupon: (code: string) => Promise<boolean>
  removeCoupon: () => Promise<void>
  setCouponCode: (code: string) => void
  createPaymentIntent: () => Promise<boolean>
  placeOrder: (paymentIntentId: string) => Promise<string | null>
  setSelectedAddress: (addressId: number | null) => void
  setNewAddress: (address: Partial<Address> | null) => void
  addAddress: (address: Omit<Address, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<Address | null>
  setStep: (step: CheckoutState['step']) => void
  fetchOrder: (orderNumber: string) => Promise<void>
  fetchOrders: () => Promise<Order[]>
  clearError: () => void
  resetPaymentState: () => void
  reset: () => void
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

const getAuthToken = (): string | null => {
  if (typeof window !== 'undefined') {
    const authData = localStorage.getItem('nadz-customer-auth')
    if (authData) {
      try {
        const parsed = JSON.parse(authData)
        return parsed.state?.token || null
      } catch {
        return null
      }
    }
  }
  return null
}

export const useCheckoutStore = create<CheckoutState>((set, get) => ({
  step: 'address',
  addresses: [],
  selectedAddressId: null,
  newAddress: null,
  summary: null,
  appliedCoupon: null,
  couponCode: '',
  couponError: null,
  couponLoading: false,
  clientSecret: null,
  paymentIntentId: null,
  order: null,
  isLoading: false,
  error: null,

  fetchAddresses: async () => {
    const token = getAuthToken()
    if (!token) return

    set({ isLoading: true, error: null })

    try {
      const response = await fetch(`${API_URL}/addresses`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (response.ok) {
        // API returns { data: { addresses: [...] } }
        const addresses = data.data?.addresses || data.data || []
        const defaultAddress = addresses.find((a: Address) => a.is_default)
        set({
          addresses,
          selectedAddressId: defaultAddress?.id || null,
          isLoading: false,
        })
      } else {
        set({ error: data.error || 'Failed to fetch addresses', isLoading: false })
      }
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch addresses', isLoading: false })
    }
  },

  fetchCheckoutSummary: async () => {
    const token = getAuthToken()
    if (!token) return

    set({ isLoading: true, error: null })

    try {
      const response = await fetch(`${API_URL}/checkout/summary`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (response.ok) {
        // Apply coupon discount to summary if one is applied
        const { appliedCoupon } = get()
        let summary = data.data
        if (appliedCoupon) {
          const discountAmount = appliedCoupon.discount_amount
          summary = {
            ...summary,
            discount_amount: discountAmount,
            grand_total: Math.max(0, summary.subtotal + summary.shipping_cost - discountAmount),
            grand_total_sgd: Math.max(0, (summary.subtotal + summary.shipping_cost - discountAmount) * summary.exchange_rate)
          }
        }
        set({ summary, isLoading: false })
      } else {
        set({ error: data.error || 'Failed to fetch checkout summary', isLoading: false })
      }
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch checkout summary', isLoading: false })
    }
  },

  applyCoupon: async (code: string) => {
    const token = getAuthToken()
    if (!token) return false

    const { summary } = get()
    if (!summary) return false

    set({ couponLoading: true, couponError: null })

    try {
      const response = await fetch(`${API_URL}/coupons/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          code,
          order_total: summary.subtotal
        }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        const coupon = data.data.coupon
        const discountAmount = data.data.discount_amount

        const appliedCoupon: AppliedCoupon = {
          id: coupon.id,
          code: coupon.code,
          description: coupon.description,
          discount_type: coupon.discount_type,
          discount_value: coupon.discount_value,
          discount_amount: discountAmount
        }

        // Update summary with discount
        const updatedSummary = {
          ...summary,
          discount_amount: discountAmount,
          grand_total: Math.max(0, summary.subtotal + summary.shipping_cost - discountAmount),
          grand_total_sgd: Math.max(0, (summary.subtotal + summary.shipping_cost - discountAmount) * summary.exchange_rate)
        }

        set({
          appliedCoupon,
          couponCode: code,
          summary: updatedSummary,
          couponLoading: false,
          couponError: null
        })

        // If payment intent already exists, recreate it with the coupon
        const { clientSecret } = get()
        if (clientSecret) {
          console.log('[Checkout] Payment intent exists, recreating with coupon...')
          // Clear old payment intent and create new one
          set({ clientSecret: null, paymentIntentId: null })
          await get().createPaymentIntent()
        }

        return true
      } else {
        set({ couponError: data.error || 'Invalid coupon', couponLoading: false })
        return false
      }
    } catch (error: any) {
      set({ couponError: error.message || 'Failed to apply coupon', couponLoading: false })
      return false
    }
  },

  removeCoupon: async () => {
    const { summary, appliedCoupon, clientSecret } = get()
    if (summary && appliedCoupon) {
      // Recalculate without discount
      const updatedSummary = {
        ...summary,
        discount_amount: 0,
        grand_total: summary.subtotal + summary.shipping_cost,
        grand_total_sgd: (summary.subtotal + summary.shipping_cost) * summary.exchange_rate
      }
      set({
        appliedCoupon: null,
        couponCode: '',
        couponError: null,
        summary: updatedSummary
      })

      // If payment intent already exists, recreate it without the coupon
      if (clientSecret) {
        console.log('[Checkout] Payment intent exists, recreating without coupon...')
        set({ clientSecret: null, paymentIntentId: null })
        await get().createPaymentIntent()
      }
    } else {
      set({ appliedCoupon: null, couponCode: '', couponError: null })
    }
  },

  setCouponCode: (code: string) => {
    set({ couponCode: code, couponError: null })
  },

  createPaymentIntent: async () => {
    const token = getAuthToken()
    if (!token) return false

    const { selectedAddressId, appliedCoupon } = get()

    console.log('[Checkout] Creating payment intent with appliedCoupon:', appliedCoupon)
    console.log('[Checkout] Sending coupon_code:', appliedCoupon?.code || null)

    set({ isLoading: true, error: null })

    try {
      const requestBody = {
        shipping_address_id: selectedAddressId,
        coupon_code: appliedCoupon?.code || null,
      }
      console.log('[Checkout] Full request body:', JSON.stringify(requestBody))

      const response = await fetch(`${API_URL}/checkout/create-payment-intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      })

      const data = await response.json()

      if (response.ok) {
        set({
          clientSecret: data.data.client_secret,
          paymentIntentId: data.data.payment_intent_id,
          isLoading: false,
        })
        return true
      } else {
        set({ error: data.error || 'Failed to create payment intent', isLoading: false })
        return false
      }
    } catch (error: any) {
      set({ error: error.message || 'Failed to create payment intent', isLoading: false })
      return false
    }
  },

  placeOrder: async (paymentIntentId: string) => {
    const token = getAuthToken()
    if (!token) return null

    const { selectedAddressId, newAddress, appliedCoupon } = get()

    set({ isLoading: true, error: null, step: 'processing' })

    try {
      const body: any = {
        payment_intent_id: paymentIntentId,
      }

      if (selectedAddressId) {
        body.shipping_address_id = selectedAddressId
      } else if (newAddress) {
        body.shipping_address = newAddress
      }

      // Include coupon if applied
      if (appliedCoupon) {
        body.coupon_code = appliedCoupon.code
      }

      const response = await fetch(`${API_URL}/checkout/place-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      })

      const data = await response.json()

      if (response.ok) {
        set({
          order: data.data.order,
          step: 'complete',
          isLoading: false,
        })
        return data.data.order_number
      } else {
        set({ error: data.error || 'Failed to place order', isLoading: false, step: 'payment' })
        return null
      }
    } catch (error: any) {
      set({ error: error.message || 'Failed to place order', isLoading: false, step: 'payment' })
      return null
    }
  },

  setSelectedAddress: (addressId) => {
    set({ selectedAddressId: addressId, newAddress: addressId ? null : get().newAddress })
  },

  setNewAddress: (address) => {
    set({ newAddress: address, selectedAddressId: address ? null : get().selectedAddressId })
  },

  addAddress: async (address) => {
    const token = getAuthToken()
    if (!token) return null

    set({ isLoading: true, error: null })

    try {
      const response = await fetch(`${API_URL}/addresses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(address),
      })

      const data = await response.json()

      if (response.ok) {
        const newAddr = data.data
        set({
          addresses: [...get().addresses, newAddr],
          selectedAddressId: newAddr.id,
          newAddress: null,
          isLoading: false,
        })
        return newAddr
      } else {
        set({ error: data.error || 'Failed to add address', isLoading: false })
        return null
      }
    } catch (error: any) {
      set({ error: error.message || 'Failed to add address', isLoading: false })
      return null
    }
  },

  setStep: (step) => {
    set({ step })
  },

  fetchOrder: async (orderNumber: string) => {
    const token = getAuthToken()
    if (!token) return

    set({ isLoading: true, error: null })

    try {
      const response = await fetch(`${API_URL}/orders/${orderNumber}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (response.ok) {
        set({ order: data.data, isLoading: false })
      } else {
        set({ error: data.error || 'Failed to fetch order', isLoading: false })
      }
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch order', isLoading: false })
    }
  },

  fetchOrders: async () => {
    const token = getAuthToken()
    if (!token) return []

    set({ isLoading: true, error: null })

    try {
      const response = await fetch(`${API_URL}/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (response.ok) {
        set({ isLoading: false })
        return data.data.orders || []
      } else {
        set({ error: data.error || 'Failed to fetch orders', isLoading: false })
        return []
      }
    } catch (error: any) {
      set({ error: error.message || 'Failed to fetch orders', isLoading: false })
      return []
    }
  },

  clearError: () => {
    set({ error: null })
  },

  // Partial reset - only resets payment state, keeps addresses
  // Use this when entering checkout to clear old payment intents
  resetPaymentState: () => {
    set({
      step: 'address',
      clientSecret: null,
      paymentIntentId: null,
      order: null,
      error: null,
      appliedCoupon: null,
      couponCode: '',
      couponError: null,
    })
  },

  // Full reset - clears everything including addresses
  // Use this when leaving checkout
  reset: () => {
    set({
      step: 'address',
      selectedAddressId: null,
      newAddress: null,
      summary: null,
      appliedCoupon: null,
      couponCode: '',
      couponError: null,
      couponLoading: false,
      clientSecret: null,
      paymentIntentId: null,
      order: null,
      error: null,
    })
  },
}))
