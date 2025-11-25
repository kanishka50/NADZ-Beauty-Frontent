const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export interface Review {
  id: number
  product_id: number
  user_id: number
  rating: number
  review_text: string
  reviewer_name: string
  status: string
  is_featured: boolean
  admin_response: string | null
  responded_at: string | null
  created_at: string
}

export interface ReviewSummary {
  average_rating: number
  total_reviews: number
  rating_distribution: {
    1: number
    2: number
    3: number
    4: number
    5: number
  }
}

export interface CanReviewResponse {
  can_review: boolean
  has_reviewed: boolean
  has_purchased: boolean
  order_id: number | null
  existing_review: Review | null
}

export interface ReviewsResponse {
  success: boolean
  data: {
    reviews: Review[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
  }
}

/**
 * Get reviews for a product
 */
export const getProductReviews = async (
  productId: number,
  options: {
    page?: number
    limit?: number
    sort_by?: 'newest' | 'oldest' | 'highest' | 'lowest'
  } = {}
): Promise<ReviewsResponse> => {
  const params = new URLSearchParams()
  if (options.page) params.append('page', options.page.toString())
  if (options.limit) params.append('limit', options.limit.toString())
  if (options.sort_by) params.append('sort_by', options.sort_by)

  const response = await fetch(
    `${API_URL}/reviews/product/${productId}?${params.toString()}`
  )

  if (!response.ok) {
    throw new Error('Failed to fetch reviews')
  }

  return response.json()
}

/**
 * Get review summary for a product
 */
export const getProductReviewSummary = async (productId: number): Promise<{ success: boolean; data: ReviewSummary }> => {
  const response = await fetch(`${API_URL}/reviews/product/${productId}/summary`)

  if (!response.ok) {
    throw new Error('Failed to fetch review summary')
  }

  return response.json()
}

/**
 * Check if current user can review a product
 */
export const checkCanReview = async (productId: number, token: string): Promise<{ success: boolean; data: CanReviewResponse }> => {
  const response = await fetch(`${API_URL}/reviews/product/${productId}/can-review`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  })

  if (!response.ok) {
    throw new Error('Failed to check review eligibility')
  }

  return response.json()
}

/**
 * Submit a new review
 */
export const submitReview = async (
  data: {
    product_id: number
    rating: number
    review_text: string
  },
  token: string
): Promise<{ success: boolean; data: { id: number; message: string }; message?: string }> => {
  const response = await fetch(`${API_URL}/reviews`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(data)
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.error || 'Failed to submit review')
  }

  return result
}
