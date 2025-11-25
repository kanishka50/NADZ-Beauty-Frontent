const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export interface Product {
  id: number
  name: string
  slug: string
  sku: string
  description: string | null
  key_ingredients: string | null
  usage_instructions: string | null
  brand_id: number
  brand_name: string
  brand_slug?: string
  category_id: number
  category_name: string
  category_slug?: string
  is_active: boolean
  is_featured: boolean
  is_new_arrival: boolean
  min_price: number | null
  max_price: number | null
  total_stock: number
  variant_count?: number
  primary_image?: string | null
  created_at: string
}

export interface ProductVariant {
  id: number
  product_id: number
  sku: string
  price: number
  compare_at_price: number | null
  cost_price: number | null
  stock_quantity: number
  is_active: boolean
  attributes: { [key: string]: string }
}

export interface ProductImage {
  id: number
  url: string
  alt_text: string | null
  is_primary: boolean
  position: number
}

export interface ProductDetail extends Product {
  variants: ProductVariant[]
  related_products?: Product[]
  images?: ProductImage[]
  brand?: {
    id: number
    name: string
    slug: string
    logo: string | null
  }
  category?: {
    id: number
    name: string
    slug: string
  }
}

export interface Category {
  id: number
  name: string
  slug: string
  description: string | null
  parent_id: number | null
  product_count: number
  subcategories?: Category[]
}

export interface Brand {
  id: number
  name: string
  slug: string
  description: string | null
  logo: string | null
  product_count: number
}

export interface PaginationInfo {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export interface ProductsResponse {
  success: boolean
  data: {
    products: Product[]
    pagination: PaginationInfo
  }
}

export interface ProductDetailResponse {
  success: boolean
  data: {
    product: ProductDetail
  }
}

export interface CategoriesResponse {
  success: boolean
  data: {
    categories: Category[]
    all: Category[]
  }
}

export interface BrandsResponse {
  success: boolean
  data: {
    brands: Brand[]
  }
}

interface ProductFilters {
  category?: string
  brand?: string
  minPrice?: number
  maxPrice?: number
  search?: string
  featured?: boolean
  newArrivals?: boolean
  inStock?: boolean
  sortBy?: string
  page?: number
  limit?: number
}

export async function getProducts(filters: ProductFilters = {}): Promise<ProductsResponse> {
  const params = new URLSearchParams()

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value))
    }
  })

  const response = await fetch(`${API_URL}/products?${params.toString()}`, {
    cache: 'no-store'
  })

  if (!response.ok) {
    throw new Error('Failed to fetch products')
  }

  return response.json()
}

export async function getProductBySlug(slug: string): Promise<ProductDetailResponse> {
  const response = await fetch(`${API_URL}/products/${slug}`, {
    cache: 'no-store'
  })

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Product not found')
    }
    throw new Error('Failed to fetch product')
  }

  return response.json()
}

export async function getFeaturedProducts(): Promise<{ success: boolean; data: { products: Product[] } }> {
  const response = await fetch(`${API_URL}/products/featured`, {
    cache: 'no-store'
  })

  if (!response.ok) {
    throw new Error('Failed to fetch featured products')
  }

  return response.json()
}

export async function getNewArrivals(): Promise<{ success: boolean; data: { products: Product[] } }> {
  const response = await fetch(`${API_URL}/products/new-arrivals`, {
    cache: 'no-store'
  })

  if (!response.ok) {
    throw new Error('Failed to fetch new arrivals')
  }

  return response.json()
}

export async function getBestSellers(): Promise<{ success: boolean; data: { products: Product[] } }> {
  const response = await fetch(`${API_URL}/products/best-sellers`, {
    cache: 'no-store'
  })

  if (!response.ok) {
    throw new Error('Failed to fetch best sellers')
  }

  return response.json()
}

export async function searchProducts(query: string, limit = 10): Promise<{ success: boolean; data: { products: Product[] } }> {
  const response = await fetch(`${API_URL}/products/search?q=${encodeURIComponent(query)}&limit=${limit}`, {
    cache: 'no-store'
  })

  if (!response.ok) {
    throw new Error('Failed to search products')
  }

  return response.json()
}

export async function getCategories(): Promise<CategoriesResponse> {
  const response = await fetch(`${API_URL}/categories`, {
    cache: 'no-store'
  })

  if (!response.ok) {
    throw new Error('Failed to fetch categories')
  }

  return response.json()
}

export async function getCategoriesMenu(): Promise<{ success: boolean; data: { menu: Category[] } }> {
  const response = await fetch(`${API_URL}/categories/menu`, {
    cache: 'no-store'
  })

  if (!response.ok) {
    throw new Error('Failed to fetch categories menu')
  }

  return response.json()
}

export async function getCategoryBySlug(slug: string, params: { page?: number; limit?: number; sortBy?: string } = {}): Promise<any> {
  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      searchParams.set(key, String(value))
    }
  })

  const response = await fetch(`${API_URL}/categories/${slug}?${searchParams.toString()}`, {
    cache: 'no-store'
  })

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Category not found')
    }
    throw new Error('Failed to fetch category')
  }

  return response.json()
}

export async function getBrands(): Promise<BrandsResponse> {
  const response = await fetch(`${API_URL}/brands`, {
    cache: 'no-store'
  })

  if (!response.ok) {
    throw new Error('Failed to fetch brands')
  }

  return response.json()
}

export async function getFeaturedBrands(): Promise<BrandsResponse> {
  const response = await fetch(`${API_URL}/brands/featured`, {
    cache: 'no-store'
  })

  if (!response.ok) {
    throw new Error('Failed to fetch featured brands')
  }

  return response.json()
}

export async function getBrandBySlug(slug: string, params: { page?: number; limit?: number; sortBy?: string; category?: string } = {}): Promise<any> {
  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      searchParams.set(key, String(value))
    }
  })

  const response = await fetch(`${API_URL}/brands/${slug}?${searchParams.toString()}`, {
    cache: 'no-store'
  })

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Brand not found')
    }
    throw new Error('Failed to fetch brand')
  }

  return response.json()
}
