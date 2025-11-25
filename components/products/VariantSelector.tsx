'use client'

import { useState, useEffect, useMemo } from 'react'
import { ProductVariant } from '@/lib/api/products'

interface VariantSelectorProps {
  variants: ProductVariant[]
  selectedVariant: ProductVariant | null
  onVariantChange: (variant: ProductVariant | null) => void
}

export function VariantSelector({ variants, selectedVariant, onVariantChange }: VariantSelectorProps) {
  // Extract all attribute names and their possible values
  const attributeOptions = useMemo(() => {
    const attributes: { [key: string]: string[] } = {}

    variants.forEach((variant) => {
      Object.entries(variant.attributes).forEach(([name, value]) => {
        if (!attributes[name]) {
          attributes[name] = []
        }
        if (!attributes[name].includes(value)) {
          attributes[name].push(value)
        }
      })
    })

    return attributes
  }, [variants])

  const attributeNames = Object.keys(attributeOptions)

  // Track selected value for each attribute
  const [selectedAttributes, setSelectedAttributes] = useState<{ [key: string]: string }>({})

  // Initialize with first variant's attributes
  useEffect(() => {
    if (variants.length > 0 && Object.keys(selectedAttributes).length === 0) {
      const firstVariant = variants[0]
      setSelectedAttributes(firstVariant.attributes)
      onVariantChange(firstVariant)
    }
  }, [variants])

  // Find matching variant when attributes change
  useEffect(() => {
    if (Object.keys(selectedAttributes).length === attributeNames.length) {
      const matchingVariant = variants.find((variant) =>
        Object.entries(selectedAttributes).every(
          ([key, value]) => variant.attributes[key] === value
        )
      )
      onVariantChange(matchingVariant || null)
    }
  }, [selectedAttributes, variants, attributeNames.length])

  // Check if a specific attribute value is available given current selections
  const isOptionAvailable = (attributeName: string, optionValue: string) => {
    const testAttributes = { ...selectedAttributes, [attributeName]: optionValue }

    return variants.some((variant) =>
      Object.entries(testAttributes).every(([key, value]) => {
        // Only check attributes that have been selected or are the one being tested
        if (!testAttributes[key]) return true
        return variant.attributes[key] === value
      })
    )
  }

  // Check if a specific option would lead to an in-stock variant
  const isOptionInStock = (attributeName: string, optionValue: string) => {
    const testAttributes = { ...selectedAttributes, [attributeName]: optionValue }

    return variants.some((variant) => {
      const matches = Object.entries(testAttributes).every(([key, value]) => {
        if (!testAttributes[key]) return true
        return variant.attributes[key] === value
      })
      return matches && variant.stock_quantity > 0
    })
  }

  const handleAttributeChange = (attributeName: string, value: string) => {
    setSelectedAttributes((prev) => ({
      ...prev,
      [attributeName]: value
    }))
  }

  if (attributeNames.length === 0) {
    return null
  }

  return (
    <div className="space-y-6">
      {attributeNames.map((attributeName) => (
        <div key={attributeName}>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-gray-900">
              {attributeName}
            </label>
            {selectedAttributes[attributeName] && (
              <span className="text-sm text-gray-500">
                Selected: {selectedAttributes[attributeName]}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {attributeOptions[attributeName].map((option) => {
              const isSelected = selectedAttributes[attributeName] === option
              const isAvailable = isOptionAvailable(attributeName, option)
              const hasStock = isOptionInStock(attributeName, option)

              return (
                <button
                  key={option}
                  onClick={() => handleAttributeChange(attributeName, option)}
                  disabled={!isAvailable}
                  className={`
                    px-4 py-2 border rounded-lg text-sm font-medium transition-all
                    ${isSelected
                      ? 'border-pink-600 bg-pink-50 text-pink-600 ring-2 ring-pink-600/20'
                      : isAvailable
                        ? hasStock
                          ? 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                          : 'border-gray-200 bg-gray-50 text-gray-400'
                        : 'border-gray-200 bg-gray-100 text-gray-300 cursor-not-allowed line-through'
                    }
                  `}
                >
                  {option}
                  {!hasStock && isAvailable && (
                    <span className="ml-1 text-xs text-gray-400">(Out of stock)</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

export default VariantSelector
