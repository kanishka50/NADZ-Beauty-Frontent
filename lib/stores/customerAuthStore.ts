import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Customer {
  id: number
  full_name: string
  email: string
  phone: string | null
  is_active: boolean
  email_verified_at: string | null
  newsletter_subscribed: boolean
  receive_order_updates: boolean
  receive_promotional_emails: boolean
  created_at: string
}

interface AuthResult {
  success: boolean
  message: string
  error?: string
}

interface UpdateProfileData {
  full_name?: string
  phone?: string
  newsletter_subscribed?: boolean
  receive_order_updates?: boolean
  receive_promotional_emails?: boolean
}

interface ChangePasswordData {
  current_password: string
  new_password: string
  confirm_password: string
}

interface CustomerAuthState {
  token: string | null
  customer: Customer | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null

  // Actions
  login: (email: string, password: string, rememberMe?: boolean) => Promise<boolean>
  register: (data: RegisterData) => Promise<boolean>
  logout: () => void
  clearError: () => void
  checkAuth: () => void
  verifyEmail: (token: string) => Promise<AuthResult>
  resendVerification: (email: string) => Promise<AuthResult>
  forgotPassword: (email: string) => Promise<AuthResult>
  resetPassword: (token: string, password: string) => Promise<AuthResult>
  fetchProfile: () => Promise<void>
  updateProfile: (data: UpdateProfileData) => Promise<AuthResult>
  changePassword: (data: ChangePasswordData) => Promise<AuthResult>
}

interface RegisterData {
  full_name: string
  email: string
  password: string
  confirm_password?: string
  phone?: string
  newsletter_subscribed?: boolean
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export const useCustomerAuthStore = create<CustomerAuthState>()(
  persist(
    (set, get) => ({
      token: null,
      customer: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email: string, password: string, rememberMe = false): Promise<boolean> => {
        set({ isLoading: true, error: null })

        try {
          const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password, remember_me: rememberMe }),
          })

          const data = await response.json()

          if (!response.ok) {
            set({
              isLoading: false,
              error: data.error || 'Login failed',
            })
            return false
          }

          set({
            token: data.data.token,
            customer: data.data.user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          })
          return true
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'An error occurred during login',
          })
          return false
        }
      },

      register: async (registerData: RegisterData): Promise<boolean> => {
        set({ isLoading: true, error: null })

        try {
          const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(registerData),
          })

          const data = await response.json()

          if (!response.ok) {
            set({
              isLoading: false,
              error: data.error || 'Registration failed',
            })
            return false
          }

          set({ isLoading: false, error: null })
          return true
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.message || 'An error occurred during registration',
          })
          return false
        }
      },

      logout: () => {
        set({
          token: null,
          customer: null,
          isAuthenticated: false,
          error: null,
        })
      },

      clearError: () => {
        set({ error: null })
      },

      checkAuth: () => {
        const { token } = get()
        if (!token) {
          set({ isAuthenticated: false, customer: null })
        }
      },

      verifyEmail: async (token: string): Promise<AuthResult> => {
        set({ isLoading: true, error: null })

        try {
          const response = await fetch(`${API_URL}/auth/verify-email`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ token }),
          })

          const data = await response.json()

          set({ isLoading: false })

          if (!response.ok) {
            const errorMsg = data.error || 'Email verification failed'
            return { success: false, message: errorMsg, error: errorMsg }
          }

          return { success: true, message: data.message }
        } catch (error: any) {
          const errorMsg = error.message || 'Email verification failed'
          set({
            isLoading: false,
            error: errorMsg,
          })
          return { success: false, message: errorMsg, error: errorMsg }
        }
      },

      resendVerification: async (email: string): Promise<AuthResult> => {
        set({ isLoading: true, error: null })

        try {
          const response = await fetch(`${API_URL}/auth/resend-verification`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email }),
          })

          const data = await response.json()

          set({ isLoading: false })

          if (!response.ok) {
            const errorMsg = data.error || 'Failed to resend verification email'
            return { success: false, message: errorMsg, error: errorMsg }
          }

          return { success: true, message: data.message }
        } catch (error: any) {
          const errorMsg = error.message || 'Failed to resend verification email'
          set({
            isLoading: false,
            error: errorMsg,
          })
          return { success: false, message: errorMsg, error: errorMsg }
        }
      },

      forgotPassword: async (email: string): Promise<AuthResult> => {
        set({ isLoading: true, error: null })

        try {
          const response = await fetch(`${API_URL}/auth/forgot-password`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email }),
          })

          const data = await response.json()

          set({ isLoading: false })

          if (!response.ok) {
            const errorMsg = data.error || 'Failed to send reset email'
            return { success: false, message: errorMsg, error: errorMsg }
          }

          return { success: true, message: data.message }
        } catch (error: any) {
          const errorMsg = error.message || 'Failed to send reset email'
          set({
            isLoading: false,
            error: errorMsg,
          })
          return { success: false, message: errorMsg, error: errorMsg }
        }
      },

      resetPassword: async (token: string, password: string): Promise<AuthResult> => {
        set({ isLoading: true, error: null })

        try {
          const response = await fetch(`${API_URL}/auth/reset-password`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ token, password }),
          })

          const data = await response.json()

          set({ isLoading: false })

          if (!response.ok) {
            const errorMsg = data.error || 'Failed to reset password'
            return { success: false, message: errorMsg, error: errorMsg }
          }

          return { success: true, message: data.message }
        } catch (error: any) {
          const errorMsg = error.message || 'Failed to reset password'
          set({
            isLoading: false,
            error: errorMsg,
          })
          return { success: false, message: errorMsg, error: errorMsg }
        }
      },

      fetchProfile: async () => {
        const { token } = get()
        if (!token) return

        try {
          const response = await fetch(`${API_URL}/auth/me`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })

          const data = await response.json()

          if (response.ok) {
            set({ customer: data.data.user })
          } else {
            // Token might be expired
            set({ token: null, customer: null, isAuthenticated: false })
          }
        } catch (error) {
          console.error('Failed to fetch profile:', error)
        }
      },

      updateProfile: async (profileData): Promise<AuthResult> => {
        const { token } = get()
        if (!token) {
          return { success: false, message: 'Not authenticated', error: 'Not authenticated' }
        }

        set({ isLoading: true, error: null })

        try {
          const response = await fetch(`${API_URL}/customer/profile`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(profileData),
          })

          const data = await response.json()

          set({ isLoading: false })

          if (!response.ok) {
            const errorMsg = data.error || 'Failed to update profile'
            return { success: false, message: errorMsg, error: errorMsg }
          }

          // Update customer in state
          if (data.data) {
            set({ customer: data.data })
          }

          return { success: true, message: data.message || 'Profile updated successfully' }
        } catch (error: any) {
          const errorMsg = error.message || 'Failed to update profile'
          set({ isLoading: false, error: errorMsg })
          return { success: false, message: errorMsg, error: errorMsg }
        }
      },

      changePassword: async (passwordData): Promise<AuthResult> => {
        const { token } = get()
        if (!token) {
          return { success: false, message: 'Not authenticated', error: 'Not authenticated' }
        }

        set({ isLoading: true, error: null })

        try {
          const response = await fetch(`${API_URL}/customer/profile/change-password`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(passwordData),
          })

          const data = await response.json()

          set({ isLoading: false })

          if (!response.ok) {
            const errorMsg = data.error || 'Failed to change password'
            return { success: false, message: errorMsg, error: errorMsg }
          }

          return { success: true, message: data.message || 'Password changed successfully' }
        } catch (error: any) {
          const errorMsg = error.message || 'Failed to change password'
          set({ isLoading: false, error: errorMsg })
          return { success: false, message: errorMsg, error: errorMsg }
        }
      },
    }),
    {
      name: 'nadz-customer-auth',
      partialize: (state) => ({
        token: state.token,
        customer: state.customer,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
