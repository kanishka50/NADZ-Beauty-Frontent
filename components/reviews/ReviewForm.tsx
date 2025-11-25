'use client'

import { useState } from 'react'
import { StarRating } from './StarRating'
import { submitReview } from '@/lib/api/reviews'

interface ReviewFormProps {
  productId: number
  token: string
  onSuccess: () => void
  onCancel: () => void
}

export const ReviewForm = ({ productId, token, onSuccess, onCancel }: ReviewFormProps) => {
  const [rating, setRating] = useState(0)
  const [reviewText, setReviewText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (rating === 0) {
      setError('Please select a rating')
      return
    }

    if (reviewText.length < 10) {
      setError('Review must be at least 10 characters long')
      return
    }

    setIsSubmitting(true)

    try {
      await submitReview({
        product_id: productId,
        rating,
        review_text: reviewText
      }, token)

      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Failed to submit review')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Write a Review</h3>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* Rating */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Your Rating *
        </label>
        <div className="flex items-center gap-3">
          <StarRating rating={rating} size="lg" interactive onChange={setRating} />
          <span className="text-sm text-gray-500">
            {rating > 0 ? `${rating} out of 5 stars` : 'Click to rate'}
          </span>
        </div>
      </div>

      {/* Review Text */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Your Review *
        </label>
        <textarea
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          rows={5}
          maxLength={2000}
          placeholder="Share your thoughts about this product. What did you like or dislike? Would you recommend it?"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
        />
        <p className="mt-1 text-sm text-gray-500">
          {reviewText.length}/2000 characters (minimum 10)
        </p>
      </div>

      {/* Buttons */}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2.5 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Submitting...
            </>
          ) : (
            'Submit Review'
          )}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-6 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          Cancel
        </button>
      </div>

      <p className="mt-4 text-xs text-gray-500">
        Your review will be visible after approval by our team.
      </p>
    </form>
  )
}

export default ReviewForm
