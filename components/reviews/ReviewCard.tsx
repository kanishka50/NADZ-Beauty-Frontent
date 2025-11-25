'use client'

import { StarRating } from './StarRating'
import { Review } from '@/lib/api/reviews'

interface ReviewCardProps {
  review: Review
}

export const ReviewCard = ({ review }: ReviewCardProps) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  return (
    <div className="border-b border-gray-200 pb-6 last:border-0">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center">
              <span className="text-pink-600 font-semibold text-lg">
                {review.reviewer_name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h4 className="font-medium text-gray-900">{review.reviewer_name}</h4>
              <div className="flex items-center gap-2 mt-0.5">
                <StarRating rating={review.rating} size="sm" />
                {review.is_featured && (
                  <span className="text-xs bg-pink-100 text-pink-600 px-2 py-0.5 rounded-full font-medium">
                    Featured
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
        <span className="text-sm text-gray-500">
          {formatDate(review.created_at)}
        </span>
      </div>

      {/* Review Text */}
      <p className="mt-4 text-gray-600 leading-relaxed">
        {review.review_text}
      </p>

      {/* Admin Response */}
      {review.admin_response && (
        <div className="mt-4 ml-6 p-4 bg-gray-50 rounded-lg border-l-4 border-pink-500">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-medium text-gray-900">Response from NADZ Beauty</span>
            {review.responded_at && (
              <span className="text-xs text-gray-500">
                - {formatDate(review.responded_at)}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-600">{review.admin_response}</p>
        </div>
      )}
    </div>
  )
}

export default ReviewCard
