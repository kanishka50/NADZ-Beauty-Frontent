import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useCustomerAuthStore } from './customerAuthStore'

export interface WishlistItem {
  id: number
  product_id: number
  product_name: string
  product_slug: string
  brand_name: string | null
  min_price: number | null
  max_price: number | null
  primary_image: string | null
  total_stock: number
  created_at: string
}

interface WishlistState {
  items: WishlistItem[]
  productIds: Set<number>
  itemCount: number
  isLoading: boolean
  error: string | null

  // Actions
  fetchWishlist: () => Promise<void>
  fetchWishlistIds: () => Promise<void>
  addToWishlist: (productId: number) => Promise<boolean>
  removeFromWishlist: (productId: number) => Promise<boolean>
  toggleWishlist: (productId: number) => Promise<boolean>
  isInWishlist: (productId: number) => boolean
  clearWishlist: () => Promise<boolean>
  clearError: () => void
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      productIds: new Set<number>(),
      itemCount: 0,
      isLoading: false,
      error: null,

      fetchWishlist: async () => {
        const authStore = useCustomerAuthStore.getState()

        if (!authStore.token) {
          set({ items: [], productIds: new Set(), itemCount: 0 })
          return
        }

        set({ isLoading: true, error: null })

        try {
          const response = await fetch(`${API_URL}/wishlist`, {
            headers: {
              'Authorization': `Bearer ${authStore.token}`,
              'Content-Type': 'application/json',
            },
          })

          // Check if response is OK and has JSON content type
          const contentType = response.headers.get('content-type')
          if (!response.ok || !contentType?.includes('application/json')) {
            set({
              isLoading: false,
              error: 'Unable to connect to server',
            })
            return
          }

          const data = await response.json()

          if (data.success) {
            const productIds = new Set<number>(data.data.items.map((item: WishlistItem) => item.product_id))
            set({
              items: data.data.items || [],
              productIds,
              itemCount: data.data.count || 0,
              isLoading: false,
            })
          } else {
            set({
              isLoading: false,
              error: data.error || 'Failed to fetch wishlist',
            })
          }
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'Failed to fetch wishlist',
          })
        }
      },

      fetchWishlistIds: async () => {
        const authStore = useCustomerAuthStore.getState()

        if (!authStore.token) {
          set({ productIds: new Set(), itemCount: 0 })
          return
        }

        try {
          const response = await fetch(`${API_URL}/wishlist/ids`, {
            headers: {
              'Authorization': `Bearer ${authStore.token}`,
              'Content-Type': 'application/json',
            },
          })

          // Check if response is OK and has JSON content type
          const contentType = response.headers.get('content-type')
          if (!response.ok || !contentType?.includes('application/json')) {
            console.error('Invalid response from wishlist/ids:', response.status)
            return
          }

          const data = await response.json()

          if (data.success) {
            set({
              productIds: new Set(data.data.product_ids || []),
              itemCount: data.data.count || 0,
            })
          }
        } catch (error) {
          console.error('Failed to fetch wishlist IDs:', error)
        }
      },

      addToWishlist: async (productId: number): Promise<boolean> => {
        const authStore = useCustomerAuthStore.getState()

        if (!authStore.token) {
          set({ error: 'Please login to add items to your wishlist' })
          return false
        }

        set({ isLoading: true, error: null })

        try {
          const response = await fetch(`${API_URL}/wishlist`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${authStore.token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ product_id: productId }),
          })

          const data = await response.json()

          if (data.success) {
            const { productIds } = get()
            const newProductIds = new Set(productIds)
            newProductIds.add(productId)
            set({
              productIds: newProductIds,
              itemCount: newProductIds.size,
              isLoading: false,
            })
            return true
          } else {
            set({
              isLoading: false,
              error: data.error || 'Failed to add to wishlist',
            })
            return false
          }
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'Failed to add to wishlist',
          })
          return false
        }
      },

      removeFromWishlist: async (productId: number): Promise<boolean> => {
        const authStore = useCustomerAuthStore.getState()

        if (!authStore.token) {
          return false
        }

        set({ isLoading: true, error: null })

        try {
          const response = await fetch(`${API_URL}/wishlist/${productId}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${authStore.token}`,
              'Content-Type': 'application/json',
            },
          })

          const data = await response.json()

          if (data.success) {
            const { productIds, items } = get()
            const newProductIds = new Set(productIds)
            newProductIds.delete(productId)
            const newItems = items.filter(item => item.product_id !== productId)
            set({
              items: newItems,
              productIds: newProductIds,
              itemCount: newProductIds.size,
              isLoading: false,
            })
            return true
          } else {
            set({
              isLoading: false,
              error: data.error || 'Failed to remove from wishlist',
            })
            return false
          }
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'Failed to remove from wishlist',
          })
          return false
        }
      },

      toggleWishlist: async (productId: number): Promise<boolean> => {
        const authStore = useCustomerAuthStore.getState()

        if (!authStore.token) {
          set({ error: 'Please login to manage your wishlist' })
          return false
        }

        const { isInWishlist } = get()
        const isCurrentlyInWishlist = isInWishlist(productId)

        set({ isLoading: true, error: null })

        try {
          const response = await fetch(`${API_URL}/wishlist/toggle`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${authStore.token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ product_id: productId }),
          })

          const data = await response.json()

          if (data.success) {
            const { productIds, items } = get()
            const newProductIds = new Set(productIds)

            if (data.data.action === 'added') {
              newProductIds.add(productId)
            } else {
              newProductIds.delete(productId)
              // Also remove from items array if present
              const newItems = items.filter(item => item.product_id !== productId)
              set({ items: newItems })
            }

            set({
              productIds: newProductIds,
              itemCount: newProductIds.size,
              isLoading: false,
            })
            return true
          } else {
            set({
              isLoading: false,
              error: data.error || 'Failed to update wishlist',
            })
            return false
          }
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'Failed to update wishlist',
          })
          return false
        }
      },

      isInWishlist: (productId: number): boolean => {
        const { productIds } = get()
        return productIds.has(productId)
      },

      clearWishlist: async (): Promise<boolean> => {
        const authStore = useCustomerAuthStore.getState()

        if (!authStore.token) {
          return false
        }

        set({ isLoading: true, error: null })

        try {
          const response = await fetch(`${API_URL}/wishlist`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${authStore.token}`,
              'Content-Type': 'application/json',
            },
          })

          const data = await response.json()

          if (data.success) {
            set({
              items: [],
              productIds: new Set(),
              itemCount: 0,
              isLoading: false,
            })
            return true
          } else {
            set({
              isLoading: false,
              error: data.error || 'Failed to clear wishlist',
            })
            return false
          }
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'Failed to clear wishlist',
          })
          return false
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'nadz-wishlist',
      partialize: (state) => ({
        // Only persist product IDs for quick UI feedback
        productIds: Array.from(state.productIds),
        itemCount: state.itemCount,
      }),
      merge: (persistedState: any, currentState) => ({
        ...currentState,
        productIds: new Set(persistedState?.productIds || []),
        itemCount: persistedState?.itemCount || 0,
      }),
    }
  )
)
