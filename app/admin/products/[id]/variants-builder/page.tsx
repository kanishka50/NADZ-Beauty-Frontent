'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/stores/authStore'

interface AttributeOption {
  id: number
  attribute_id: number
  option_value: string
  display_order: number
}

interface ProductAttribute {
  id: number
  product_id: number
  attribute_name: string
  display_order: number
  options: AttributeOption[]
}

interface Product {
  id: number
  name: string
  sku: string
}

interface VariantCombination {
  attribute_id: number
  option_id: number
}

interface GeneratedVariant {
  combination: VariantCombination[]
  sku: string
  price: string
  stock_quantity: string
  selected: boolean
  displayName: string
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export default function VariantsBuilderPage() {
  const params = useParams()
  const router = useRouter()
  const { token } = useAuthStore()
  const productId = params.id as string

  const [product, setProduct] = useState<Product | null>(null)
  const [attributes, setAttributes] = useState<ProductAttribute[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Selected options for each attribute
  const [selectedOptions, setSelectedOptions] = useState<{ [attributeId: number]: number[] }>({})

  // Generated combinations
  const [generatedVariants, setGeneratedVariants] = useState<GeneratedVariant[]>([])

  // Bulk settings
  const [baseSku, setBaseSku] = useState('')
  const [basePrice, setBasePrice] = useState('')
  const [baseStock, setBaseStock] = useState('0')

  // Fetch product and attributes
  const fetchData = async () => {
    try {
      const response = await fetch(`${API_URL}/admin/products/${productId}/attributes`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await response.json()
      if (data.success) {
        setProduct(data.data.product)
        setAttributes(data.data.attributes)

        // Auto-set base SKU from product
        if (data.data.product.sku) {
          setBaseSku(data.data.product.sku)
        }
      } else {
        setError(data.error || 'Failed to fetch data')
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [productId])

  const handleToggleOption = (attributeId: number, optionId: number) => {
    setSelectedOptions((prev) => {
      const current = prev[attributeId] || []
      const exists = current.includes(optionId)

      return {
        ...prev,
        [attributeId]: exists
          ? current.filter((id) => id !== optionId)
          : [...current, optionId],
      }
    })
  }

  const handleSelectAllOptions = (attributeId: number) => {
    const attribute = attributes.find((a) => a.id === attributeId)
    if (attribute) {
      setSelectedOptions((prev) => ({
        ...prev,
        [attributeId]: attribute.options.map((o) => o.id),
      }))
    }
  }

  const handleDeselectAllOptions = (attributeId: number) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [attributeId]: [],
    }))
  }

  const generateCombinations = () => {
    setError(null)
    setSuccess(null)

    // Validate that at least one attribute has selected options
    const hasSelections = Object.values(selectedOptions).some((opts) => opts.length > 0)
    if (!hasSelections) {
      setError('Please select at least one option from one attribute')
      return
    }

    // Build attributeOptions array for backend
    const attributeOptions = Object.entries(selectedOptions)
      .filter(([_, optionIds]) => optionIds.length > 0)
      .map(([attributeId, optionIds]) => ({
        attribute_id: parseInt(attributeId),
        option_ids: optionIds,
      }))

    // Generate combinations locally
    const generateCartesian = (arrays: number[][]): number[][] => {
      return arrays.reduce(
        (acc, curr) => {
          return acc.flatMap((a) => curr.map((b) => [...a, b]))
        },
        [[]] as number[][]
      )
    }

    const optionArrays = attributeOptions.map((attr) => attr.option_ids)
    const combinations = generateCartesian(optionArrays)

    // Map to GeneratedVariant format
    const variants: GeneratedVariant[] = combinations.map((combination) => {
      const variantCombination: VariantCombination[] = combination.map((optionId, index) => ({
        attribute_id: attributeOptions[index].attribute_id,
        option_id: optionId,
      }))

      // Create display name from option values
      const displayParts: string[] = []
      variantCombination.forEach((vc) => {
        const attribute = attributes.find((a) => a.id === vc.attribute_id)
        const option = attribute?.options.find((o) => o.id === vc.option_id)
        if (option) {
          displayParts.push(option.option_value)
        }
      })
      const displayName = displayParts.join(' / ')

      // Generate SKU suffix from option values (e.g., 300ML-GREEN)
      const skuSuffix = displayParts
        .map((p) => p.toUpperCase().replace(/\s+/g, ''))
        .join('-')

      return {
        combination: variantCombination,
        sku: baseSku ? `${baseSku}-${skuSuffix}` : skuSuffix,
        price: basePrice,
        stock_quantity: baseStock,
        selected: true,
        displayName,
      }
    })

    setGeneratedVariants(variants)
    setSuccess(`Generated ${variants.length} variant combination(s)`)
  }

  const handleToggleVariant = (index: number) => {
    setGeneratedVariants((prev) =>
      prev.map((v, i) => (i === index ? { ...v, selected: !v.selected } : v))
    )
  }

  const handleSelectAll = () => {
    setGeneratedVariants((prev) => prev.map((v) => ({ ...v, selected: true })))
  }

  const handleDeselectAll = () => {
    setGeneratedVariants((prev) => prev.map((v) => ({ ...v, selected: false })))
  }

  const handleUpdateVariant = (index: number, field: string, value: string) => {
    setGeneratedVariants((prev) =>
      prev.map((v, i) => (i === index ? { ...v, [field]: value } : v))
    )
  }

  const handleApplyBulk = () => {
    setGeneratedVariants((prev) =>
      prev.map((v) => ({
        ...v,
        price: basePrice,
        stock_quantity: baseStock,
      }))
    )
    setSuccess('Bulk settings applied to all variants')
  }

  const handleCreateVariants = async () => {
    setError(null)
    setSuccess(null)

    const selectedVariants = generatedVariants.filter((v) => v.selected)

    if (selectedVariants.length === 0) {
      setError('Please select at least one variant to create')
      return
    }

    // Validate all selected variants have required fields
    for (const variant of selectedVariants) {
      if (!variant.sku || variant.sku.trim().length === 0) {
        setError('All selected variants must have a SKU')
        return
      }
      if (!variant.price || variant.price.trim().length === 0 || isNaN(parseFloat(variant.price))) {
        setError('All selected variants must have a valid price')
        return
      }
    }

    try {
      let createdCount = 0
      let errorCount = 0
      const errors: string[] = []

      for (const variant of selectedVariants) {
        try {
          const response = await fetch(`${API_URL}/admin/products/${productId}/variants`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              sku: variant.sku.trim(),
              price: parseFloat(variant.price),
              stock_quantity: parseInt(variant.stock_quantity) || 0,
              is_active: true,
              attributes: variant.combination,
            }),
          })

          const data = await response.json()

          if (data.success) {
            createdCount++
          } else {
            errorCount++
            errors.push(`${variant.displayName}: ${data.error}`)
          }
        } catch (err: any) {
          errorCount++
          errors.push(`${variant.displayName}: ${err.message}`)
        }
      }

      if (createdCount > 0) {
        setSuccess(`Successfully created ${createdCount} variant(s)`)
        // Clear generated variants after successful creation
        setTimeout(() => {
          router.push(`/admin/products/${productId}/variants`)
        }, 2000)
      }

      if (errorCount > 0) {
        setError(`Failed to create ${errorCount} variant(s). Errors: ${errors.join('; ')}`)
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-600">Loading...</p>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-600">Product not found</p>
      </div>
    )
  }

  if (attributes.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => router.push('/admin/products')}
          className="text-gray-600 hover:text-gray-900 mb-4 flex items-center"
        >
          ← Back to Products
        </button>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Attributes Defined</h2>
          <p className="text-gray-600 mb-4">
            You need to create product attributes before generating variants.
          </p>
          <button
            onClick={() => router.push(`/admin/products/${productId}/attributes`)}
            className="bg-pink-600 text-white px-4 py-2 rounded-md hover:bg-pink-700"
          >
            Go to Attributes
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => router.push(`/admin/products/${productId}/variants`)}
          className="text-gray-600 hover:text-gray-900 mb-4 flex items-center"
        >
          ← Back to Variants
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Variant Combination Builder</h1>
          <p className="text-gray-600 mt-1">{product.name}</p>
          <p className="text-sm text-gray-500 mt-2">
            Select options from each attribute to generate all possible combinations
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded mb-4">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Step 1: Select Options */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Step 1: Select Options</h2>
          <div className="space-y-6">
            {attributes.map((attribute) => (
              <div key={attribute.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-semibold text-gray-900">{attribute.attribute_name}</h3>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleSelectAllOptions(attribute.id)}
                      className="text-xs text-blue-600 hover:text-blue-800"
                    >
                      Select All
                    </button>
                    <button
                      onClick={() => handleDeselectAllOptions(attribute.id)}
                      className="text-xs text-gray-600 hover:text-gray-800"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {attribute.options.map((option) => {
                    const isSelected = (selectedOptions[attribute.id] || []).includes(option.id)
                    return (
                      <button
                        key={option.id}
                        onClick={() => handleToggleOption(attribute.id, option.id)}
                        className={`px-3 py-1 rounded-full text-sm transition-colors ${
                          isSelected
                            ? 'bg-pink-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {option.option_value}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-gray-200 pt-6">
            <h3 className="font-semibold mb-3">Bulk Settings</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Base SKU
                </label>
                <input
                  type="text"
                  value={baseSku}
                  onChange={(e) => setBaseSku(e.target.value)}
                  placeholder="PRODUCT-SKU"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Will be combined with option values (e.g., {baseSku ? `${baseSku}-300ML-GREEN` : 'SKU-300ML-GREEN'})
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Base Price (LKR)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  placeholder="2999"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Base Stock Quantity
                </label>
                <input
                  type="number"
                  value={baseStock}
                  onChange={(e) => setBaseStock(e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                />
              </div>
            </div>
          </div>

          <button
            onClick={generateCombinations}
            className="w-full mt-6 bg-pink-600 text-white px-4 py-3 rounded-md hover:bg-pink-700 font-semibold"
          >
            Generate Combinations
          </button>
        </div>

        {/* Step 2: Review & Create */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Step 2: Review & Create</h2>
            {generatedVariants.length > 0 && (
              <div className="flex space-x-2">
                <button
                  onClick={handleSelectAll}
                  className="text-xs text-blue-600 hover:text-blue-800"
                >
                  Select All
                </button>
                <button
                  onClick={handleDeselectAll}
                  className="text-xs text-gray-600 hover:text-gray-800"
                >
                  Deselect All
                </button>
                <button
                  onClick={handleApplyBulk}
                  className="text-xs text-green-600 hover:text-green-800"
                >
                  Apply Bulk Settings
                </button>
              </div>
            )}
          </div>

          {generatedVariants.length === 0 ? (
            <div className="text-center text-gray-500 py-12">
              <p>No combinations generated yet.</p>
              <p className="text-sm mt-2">Select options and click &quot;Generate Combinations&quot;</p>
            </div>
          ) : (
            <>
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {generatedVariants.map((variant, index) => (
                  <div
                    key={index}
                    className={`border rounded-lg p-3 ${
                      variant.selected ? 'border-pink-400 bg-pink-50' : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        checked={variant.selected}
                        onChange={() => handleToggleVariant(index)}
                        className="mt-1 h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded"
                      />
                      <div className="flex-1 space-y-2">
                        <p className="font-medium text-gray-900">{variant.displayName}</p>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="block text-xs text-gray-600">SKU</label>
                            <input
                              type="text"
                              value={variant.sku}
                              onChange={(e) => handleUpdateVariant(index, 'sku', e.target.value)}
                              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600">Price (LKR)</label>
                            <input
                              type="number"
                              step="0.01"
                              value={variant.price}
                              onChange={(e) => handleUpdateVariant(index, 'price', e.target.value)}
                              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600">Stock</label>
                            <input
                              type="number"
                              value={variant.stock_quantity}
                              onChange={(e) =>
                                handleUpdateVariant(index, 'stock_quantity', e.target.value)
                              }
                              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 border-t border-gray-200 pt-4">
                <p className="text-sm text-gray-600 mb-4">
                  {generatedVariants.filter((v) => v.selected).length} of {generatedVariants.length}{' '}
                  variants selected
                </p>
                <button
                  onClick={handleCreateVariants}
                  className="w-full bg-green-600 text-white px-4 py-3 rounded-md hover:bg-green-700 font-semibold"
                >
                  Create Selected Variants
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
