import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useCustomerAuthStore } from './customerAuthStore'

export interface CartItem {
  id: number
  cart_id: number
  product_id: number
  variant_id: number
  quantity: number
  price_at_add: string
  product_name: string
  product_slug: string
  brand_name: string | null
  variant_sku: string
  variant_price: string
  variant_compare_price: string | null
  variant_stock: number
  variant_attributes: Record<string, string> | null
  primary_image?: string | null
}

export interface Cart {
  id: number
  user_id: number | null
  session_id: string | null
  status: 'active' | 'merged' | 'converted' | 'abandoned'
  items: CartItem[]
  item_count: number
  subtotal: number
}

interface CartState {
  cart: Cart | null
  items: CartItem[]
  itemCount: number
  subtotal: number
  isLoading: boolean
  isDrawerOpen: boolean
  error: string | null
  sessionId: string | null

  // Actions
  fetchCart: () => Promise<void>
  addToCart: (productId: number, variantId: number, quantity?: number) => Promise<boolean>
  updateQuantity: (itemId: number, quantity: number) => Promise<boolean>
  removeItem: (itemId: number) => Promise<boolean>
  clearCart: () => Promise<boolean>
  mergeGuestCart: () => Promise<void>
  openDrawer: () => void
  closeDrawer: () => void
  toggleDrawer: () => void
  clearError: () => void
  getSessionId: () => string
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

// Generate or get session ID for guest users
const generateSessionId = (): string => {
  return 'guest_' + Math.random().toString(36).substring(2) + Date.now().toString(36)
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: null,
      items: [],
      itemCount: 0,
      subtotal: 0,
      isLoading: false,
      isDrawerOpen: false,
      error: null,
      sessionId: null,

      getSessionId: () => {
        let { sessionId } = get()
        if (!sessionId) {
          sessionId = generateSessionId()
          set({ sessionId })
        }
        return sessionId
      },

      fetchCart: async () => {
        const { getSessionId } = get()
        const authStore = useCustomerAuthStore.getState()

        set({ isLoading: true, error: null })

        try {
          const headers: Record<string, string> = {
            'Content-Type': 'application/json',
          }

          // Add auth token if logged in
          if (authStore.token) {
            headers['Authorization'] = `Bearer ${authStore.token}`
          } else {
            // Use session ID for guests
            headers['X-Session-Id'] = getSessionId()
          }

          const response = await fetch(`${API_URL}/cart`, { headers })
          const data = await response.json()

          if (data.success) {
            set({
              cart: data.data.cart,
              items: data.data.items || [],
              itemCount: data.data.item_count || 0,
              subtotal: data.data.subtotal || 0,
              isLoading: false,
            })
          } else {
            set({
              isLoading: false,
              error: data.error || 'Failed to fetch cart',
            })
          }
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'Failed to fetch cart',
          })
        }
      },

      addToCart: async (productId: number, variantId: number, quantity = 1): Promise<boolean> => {
        const { getSessionId } = get()
        const authStore = useCustomerAuthStore.getState()

        set({ isLoading: true, error: null })

        try {
          const headers: Record<string, string> = {
            'Content-Type': 'application/json',
          }

          if (authStore.token) {
            headers['Authorization'] = `Bearer ${authStore.token}`
          } else {
            headers['X-Session-Id'] = getSessionId()
          }

          const response = await fetch(`${API_URL}/cart/items`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              product_id: productId,
              variant_id: variantId,
              quantity,
            }),
          })

          const data = await response.json()

          if (data.success) {
            set({
              cart: data.data.cart,
              items: data.data.items || [],
              itemCount: data.data.item_count || 0,
              subtotal: data.data.subtotal || 0,
              isLoading: false,
              isDrawerOpen: true, // Open drawer when item added
            })
            return true
          } else {
            set({
              isLoading: false,
              error: data.error || 'Failed to add item to cart',
            })
            return false
          }
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'Failed to add item to cart',
          })
          return false
        }
      },

      updateQuantity: async (itemId: number, quantity: number): Promise<boolean> => {
        const { getSessionId } = get()
        const authStore = useCustomerAuthStore.getState()

        set({ isLoading: true, error: null })

        try {
          const headers: Record<string, string> = {
            'Content-Type': 'application/json',
          }

          if (authStore.token) {
            headers['Authorization'] = `Bearer ${authStore.token}`
          } else {
            headers['X-Session-Id'] = getSessionId()
          }

          const response = await fetch(`${API_URL}/cart/items/${itemId}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify({ quantity }),
          })

          const data = await response.json()

          if (data.success) {
            set({
              cart: data.data.cart,
              items: data.data.items || [],
              itemCount: data.data.item_count || 0,
              subtotal: data.data.subtotal || 0,
              isLoading: false,
            })
            return true
          } else {
            set({
              isLoading: false,
              error: data.error || 'Failed to update cart',
            })
            return false
          }
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'Failed to update cart',
          })
          return false
        }
      },

      removeItem: async (itemId: number): Promise<boolean> => {
        const { getSessionId } = get()
        const authStore = useCustomerAuthStore.getState()

        set({ isLoading: true, error: null })

        try {
          const headers: Record<string, string> = {
            'Content-Type': 'application/json',
          }

          if (authStore.token) {
            headers['Authorization'] = `Bearer ${authStore.token}`
          } else {
            headers['X-Session-Id'] = getSessionId()
          }

          const response = await fetch(`${API_URL}/cart/items/${itemId}`, {
            method: 'DELETE',
            headers,
          })

          const data = await response.json()

          if (data.success) {
            set({
              cart: data.data.cart,
              items: data.data.items || [],
              itemCount: data.data.item_count || 0,
              subtotal: data.data.subtotal || 0,
              isLoading: false,
            })
            return true
          } else {
            set({
              isLoading: false,
              error: data.error || 'Failed to remove item',
            })
            return false
          }
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'Failed to remove item',
          })
          return false
        }
      },

      clearCart: async (): Promise<boolean> => {
        const { getSessionId } = get()
        const authStore = useCustomerAuthStore.getState()

        set({ isLoading: true, error: null })

        try {
          const headers: Record<string, string> = {
            'Content-Type': 'application/json',
          }

          if (authStore.token) {
            headers['Authorization'] = `Bearer ${authStore.token}`
          } else {
            headers['X-Session-Id'] = getSessionId()
          }

          const response = await fetch(`${API_URL}/cart`, {
            method: 'DELETE',
            headers,
          })

          const data = await response.json()

          if (data.success) {
            set({
              cart: null,
              items: [],
              itemCount: 0,
              subtotal: 0,
              isLoading: false,
            })
            return true
          } else {
            set({
              isLoading: false,
              error: data.error || 'Failed to clear cart',
            })
            return false
          }
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'Failed to clear cart',
          })
          return false
        }
      },

      mergeGuestCart: async () => {
        const { sessionId } = get()
        const authStore = useCustomerAuthStore.getState()

        if (!authStore.token || !sessionId) return

        try {
          const response = await fetch(`${API_URL}/cart/merge`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${authStore.token}`,
            },
            body: JSON.stringify({ session_id: sessionId }),
          })

          const data = await response.json()

          if (data.success) {
            set({
              cart: data.data.cart,
              items: data.data.items || [],
              itemCount: data.data.item_count || 0,
              subtotal: data.data.subtotal || 0,
              // Clear session ID after merge (user is now logged in)
              sessionId: null,
            })
          }
        } catch (error) {
          console.error('Failed to merge cart:', error)
        }
      },

      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),
      clearError: () => set({ error: null }),
    }),
    {
      name: 'nadz-cart',
      partialize: (state) => ({
        sessionId: state.sessionId,
        // Don't persist cart data - always fetch fresh from server
      }),
    }
  )
)
