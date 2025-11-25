'use client'

import { StarRating } from './StarRating'
import { ReviewSummary as ReviewSummaryType } from '@/lib/api/reviews'

interface ReviewSummaryProps {
  summary: ReviewSummaryType
}

export const ReviewSummary = ({ summary }: ReviewSummaryProps) => {
  const { average_rating, total_reviews, rating_distribution } = summary

  // Calculate percentage for each rating
  const getPercentage = (count: number) => {
    if (total_reviews === 0) return 0
    return Math.round((count / total_reviews) * 100)
  }

  return (
    <div className="flex flex-col sm:flex-row gap-8 p-6 bg-gray-50 rounded-xl">
      {/* Average Rating */}
      <div className="flex flex-col items-center justify-center sm:min-w-[150px]">
        <span className="text-5xl font-bold text-gray-900">
          {average_rating.toFixed(1)}
        </span>
        <div className="mt-2">
          <StarRating rating={average_rating} size="lg" />
        </div>
        <span className="mt-2 text-sm text-gray-500">
          Based on {total_reviews} {total_reviews === 1 ? 'review' : 'reviews'}
        </span>
      </div>

      {/* Rating Distribution */}
      <div className="flex-1 space-y-2">
        {[5, 4, 3, 2, 1].map((rating) => {
          const count = rating_distribution[rating as 1 | 2 | 3 | 4 | 5]
          const percentage = getPercentage(count)

          return (
            <div key={rating} className="flex items-center gap-3">
              <span className="text-sm text-gray-600 w-12">{rating} star</span>
              <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-yellow-400 rounded-full transition-all duration-300"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="text-sm text-gray-500 w-12 text-right">
                {count}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default ReviewSummary
