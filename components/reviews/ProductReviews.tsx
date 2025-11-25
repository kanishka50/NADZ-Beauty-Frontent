'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { StarRating } from './StarRating'
import { ReviewSummary } from './ReviewSummary'
import { ReviewCard } from './ReviewCard'
import { ReviewForm } from './ReviewForm'
import {
  Review,
  ReviewSummary as ReviewSummaryType,
  CanReviewResponse,
  getProductReviews,
  getProductReviewSummary,
  checkCanReview
} from '@/lib/api/reviews'
import { useCustomerAuthStore } from '@/lib/stores/customerAuthStore'

interface ProductReviewsProps {
  productId: number
  productSlug: string
}

export const ProductReviews = ({ productId, productSlug }: ProductReviewsProps) => {
  const router = useRouter()
  const { isAuthenticated, token } = useCustomerAuthStore()

  const [reviews, setReviews] = useState<Review[]>([])
  const [summary, setSummary] = useState<ReviewSummaryType | null>(null)
  const [canReviewData, setCanReviewData] = useState<CanReviewResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'highest' | 'lowest'>('newest')

  const [showReviewForm, setShowReviewForm] = useState(false)
  const [reviewSubmitted, setReviewSubmitted] = useState(false)

  const fetchReviews = async () => {
    try {
      const result = await getProductReviews(productId, {
        page,
        limit: 5,
        sort_by: sortBy
      })
      setReviews(result.data.reviews)
      setTotalPages(result.data.pagination.totalPages)
    } catch (err) {
      console.error('Failed to fetch reviews:', err)
    }
  }

  const fetchSummary = async () => {
    try {
      const result = await getProductReviewSummary(productId)
      setSummary(result.data)
    } catch (err) {
      console.error('Failed to fetch summary:', err)
    }
  }

  const fetchCanReview = async () => {
    if (!isAuthenticated || !token) {
      console.log('Not fetching can-review: isAuthenticated=', isAuthenticated, 'token exists=', !!token)
      return
    }
    try {
      console.log('Checking review eligibility for product:', productId)
      const result = await checkCanReview(productId, token)
      console.log('Can review result:', result.data)
      setCanReviewData(result.data)
    } catch (err) {
      console.error('Failed to check review eligibility:', err)
    }
  }

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      setError(null)
      try {
        await Promise.all([fetchReviews(), fetchSummary()])
        if (isAuthenticated && token) {
          await fetchCanReview()
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load reviews')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [productId, isAuthenticated, token])

  useEffect(() => {
    fetchReviews()
  }, [page, sortBy])

  const handleWriteReviewClick = () => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/shop/${productSlug}`)
      return
    }
    setShowReviewForm(true)
  }

  const handleReviewSuccess = () => {
    setShowReviewForm(false)
    setReviewSubmitted(true)
    // Refresh data
    fetchReviews()
    fetchSummary()
    fetchCanReview()
  }

  if (loading) {
    return (
      <div className="py-12">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="h-32 bg-gray-200 rounded" />
          <div className="space-y-4">
            <div className="h-24 bg-gray-200 rounded" />
            <div className="h-24 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="py-12 border-t">
      <h2 className="text-2xl font-serif font-bold text-gray-900 mb-8">
        Customer Reviews
      </h2>

      {/* Review Summary */}
      {summary && summary.total_reviews > 0 && (
        <ReviewSummary summary={summary} />
      )}

      {/* Write Review Button */}
      <div className="mt-8">
        {reviewSubmitted ? (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-700">
              Thank you for your review! It will be visible after approval.
            </p>
          </div>
        ) : showReviewForm ? (
          <ReviewForm
            productId={productId}
            token={token || ''}
            onSuccess={handleReviewSuccess}
            onCancel={() => setShowReviewForm(false)}
          />
        ) : (
          <div className="flex items-center justify-between">
            <div>
              {isAuthenticated ? (
                canReviewData?.can_review ? (
                  <button
                    onClick={handleWriteReviewClick}
                    className="px-6 py-3 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 transition-colors"
                  >
                    Write a Review
                  </button>
                ) : canReviewData?.has_reviewed ? (
                  <p className="text-gray-600">You have already reviewed this product.</p>
                ) : (
                  <p className="text-gray-600">
                    Purchase this product to leave a review.
                  </p>
                )
              ) : (
                <button
                  onClick={handleWriteReviewClick}
                  className="px-6 py-3 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 transition-colors"
                >
                  Login to Write a Review
                </button>
              )}
            </div>

            {/* Sort Options */}
            {reviews.length > 0 && (
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as typeof sortBy)
                  setPage(1)
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="highest">Highest Rated</option>
                <option value="lowest">Lowest Rated</option>
              </select>
            )}
          </div>
        )}
      </div>

      {/* Reviews List */}
      {reviews.length > 0 ? (
        <div className="mt-8 space-y-6">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-gray-600">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-8 text-center py-12 bg-gray-50 rounded-xl">
          <svg
            className="w-16 h-16 mx-auto text-gray-300 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Reviews Yet</h3>
          <p className="text-gray-500">Be the first to review this product!</p>
        </div>
      )}
    </div>
  )
}

export default ProductReviews
