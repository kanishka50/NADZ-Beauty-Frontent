// Common Types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  error?: string
}

// Currency Types
export interface Currency {
  code: string
  symbol: string
  rate: number
}

export interface DualPrice {
  lkr: number
  sgd: number
}

// Product Types
export interface Product {
  id: number
  name: string
  slug: string
  sku: string
  description: string
  short_description?: string
  regular_price: number
  sale_price: number
  discount_percentage: number
  stock_quantity: number
  is_active: boolean
  is_featured: boolean
  is_new_arrival: boolean
  is_special_offer: boolean
  brand_id: number
  brand_name: string
  category_id: number
  category_name: string
  images: ProductImage[]
  price_lkr: number
  price_sgd: number
  sale_price_lkr: number
  sale_price_sgd: number
}

export interface ProductImage {
  id: number
  product_id: number
  image_url: string
  alt_text: string
  display_order: number
  is_primary: boolean
}

export interface Category {
  id: number
  name: string
  slug: string
  description?: string
  image_url?: string
  parent_id?: number
  display_order: number
}

export interface Brand {
  id: number
  name: string
  slug: string
  logo_url?: string
  description?: string
}

// Cart Types
export interface CartItem {
  product_id: number
  product: Product
  quantity: number
  price_lkr: number
  price_sgd: number
  subtotal_lkr: number
  subtotal_sgd: number
}

export interface Cart {
  items: CartItem[]
  total_items: number
  subtotal_lkr: number
  subtotal_sgd: number
  shipping_cost_lkr: number
  shipping_cost_sgd: number
  discount_amount_lkr: number
  discount_amount_sgd: number
  grand_total_lkr: number
  grand_total_sgd: number
  exchange_rate: number
}

// User Types
export interface User {
  id: number
  full_name: string
  email: string
  mobile_number?: string
  country: string
  is_verified: boolean
  created_at: string
}

export interface Address {
  id: number
  user_id: number
  address_line1: string
  address_line2?: string
  city: string
  state_province: string
  postal_code: string
  country: string
  is_default: boolean
  address_type: 'billing' | 'shipping'
}

// Order Types
export interface Order {
  id: number
  order_number: string
  user_id: number
  order_status: OrderStatus
  payment_status: PaymentStatus
  subtotal: number
  shipping_cost: number
  discount_amount: number
  grand_total: number
  display_currency: string
  payment_currency: string
  exchange_rate_used: number
  grand_total_sgd: number
  shipping_address: Address
  billing_address: Address
  items: OrderItem[]
  created_at: string
  updated_at: string
}

export interface OrderItem {
  id: number
  order_id: number
  product_id: number
  product_name: string
  quantity: number
  unit_price: number
  subtotal: number
}

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded'

export type PaymentStatus =
  | 'pending'
  | 'completed'
  | 'failed'
  | 'refunded'

// Review Types
export interface Review {
  id: number
  product_id: number
  user_id: number
  user_name: string
  rating: number
  comment: string
  is_approved: boolean
  created_at: string
}

// Discount Types
export interface DiscountCode {
  id: number
  code: string
  discount_type: 'percentage' | 'fixed'
  discount_value: number
  min_order_value: number
  max_discount_amount?: number
  valid_from: string
  valid_until: string
  usage_limit?: number
  times_used: number
  is_active: boolean
}
