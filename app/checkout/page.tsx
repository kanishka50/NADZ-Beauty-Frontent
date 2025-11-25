'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { useCustomerAuthStore } from '@/lib/stores/customerAuthStore'
import { useCheckoutStore, Address } from '@/lib/stores/checkoutStore'
import { useCartStore } from '@/lib/stores/cartStore'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '')

// Address Form Component
function AddressForm({
  address,
  onChange,
}: {
  address: Partial<Address>
  onChange: (address: Partial<Address>) => void
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
          <input
            type="text"
            value={address.full_name || ''}
            onChange={(e) => onChange({ ...address, full_name: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
          <input
            type="tel"
            value={address.phone || ''}
            onChange={(e) => onChange({ ...address, phone: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            required
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Address Line 1</label>
        <input
          type="text"
          value={address.address_line1 || ''}
          onChange={(e) => onChange({ ...address, address_line1: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Address Line 2 (Optional)</label>
        <input
          type="text"
          value={address.address_line2 || ''}
          onChange={(e) => onChange({ ...address, address_line2: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
        />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="col-span-2 sm:col-span-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
          <input
            type="text"
            value={address.city || ''}
            onChange={(e) => onChange({ ...address, city: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            required
          />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">State/Province</label>
          <input
            type="text"
            value={address.state || ''}
            onChange={(e) => onChange({ ...address, state: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code</label>
          <input
            type="text"
            value={address.postal_code || ''}
            onChange={(e) => onChange({ ...address, postal_code: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
          <input
            type="text"
            value={address.country || 'Sri Lanka'}
            onChange={(e) => onChange({ ...address, country: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            required
          />
        </div>
      </div>
    </div>
  )
}

// Payment Form Component
function PaymentForm({ onSuccess }: { onSuccess: (paymentIntentId: string) => void }) {
  const stripe = useStripe()
  const elements = useElements()
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentError, setPaymentError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!stripe || !elements) return

    setIsProcessing(true)
    setPaymentError(null)

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    })

    if (error) {
      setPaymentError(error.message || 'Payment failed')
      setIsProcessing(false)
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      onSuccess(paymentIntent.id)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      {paymentError && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {paymentError}
        </div>
      )}
      <button
        type="submit"
        disabled={!stripe || isProcessing}
        className="mt-6 w-full py-3 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        {isProcessing ? 'Processing...' : 'Pay Now'}
      </button>
    </form>
  )
}

// Step Indicator
function StepIndicator({ currentStep }: { currentStep: string }) {
  const steps = [
    { id: 'address', label: 'Shipping' },
    { id: 'payment', label: 'Payment' },
    { id: 'complete', label: 'Confirmation' },
  ]

  return (
    <div className="flex items-center justify-center mb-8">
      {steps.map((step, index) => (
        <div key={step.id} className="flex items-center">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              currentStep === step.id || steps.findIndex(s => s.id === currentStep) > index
                ? 'bg-pink-600 text-white'
                : 'bg-gray-200 text-gray-600'
            }`}
          >
            {index + 1}
          </div>
          <span className={`ml-2 text-sm ${currentStep === step.id ? 'font-medium text-gray-900' : 'text-gray-500'}`}>
            {step.label}
          </span>
          {index < steps.length - 1 && (
            <div className="w-12 sm:w-24 h-px bg-gray-300 mx-4" />
          )}
        </div>
      ))}
    </div>
  )
}

export default function CheckoutPage() {
  const router = useRouter()
  const { isAuthenticated, customer } = useCustomerAuthStore()
  const { fetchCart } = useCartStore()
  const {
    step,
    addresses,
    selectedAddressId,
    newAddress,
    summary,
    appliedCoupon,
    couponCode,
    couponError,
    couponLoading,
    clientSecret,
    isLoading,
    error,
    fetchAddresses,
    fetchCheckoutSummary,
    applyCoupon,
    removeCoupon,
    setCouponCode,
    createPaymentIntent,
    placeOrder,
    setSelectedAddress,
    setNewAddress,
    addAddress,
    setStep,
    clearError,
    resetPaymentState,
    reset,
  } = useCheckoutStore()

  const [useNewAddress, setUseNewAddress] = useState(false)
  const [formAddress, setFormAddress] = useState<Partial<Address>>({
    address_type: 'shipping',
    country: 'Sri Lanka',
  })
  const [orderPlaced, setOrderPlaced] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login?redirect=/checkout')
      return
    }

    // Reset payment state (clear old clientSecret/paymentIntentId) before initializing
    // This prevents "PaymentIntent is in a terminal state" error when revisiting checkout
    // Using resetPaymentState instead of reset to preserve address selection
    resetPaymentState()

    const initCheckout = async () => {
      await fetchAddresses()
      await fetchCheckoutSummary()
    }

    initCheckout()

    return () => {
      reset()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, router])

  // Redirect to cart if cart is empty (but not if order is complete or being placed)
  useEffect(() => {
    if (error === 'Cart is empty' && step !== 'complete' && step !== 'processing' && !orderPlaced) {
      router.push('/cart')
    }
  }, [error, router, step, orderPlaced])

  const handleContinueToPayment = async () => {
    if (useNewAddress) {
      if (!formAddress.full_name || !formAddress.phone || !formAddress.address_line1 || !formAddress.city) {
        return
      }
      // Save the new address
      const savedAddress = await addAddress({
        ...formAddress,
        address_type: 'shipping',
        is_default: addresses.length === 0,
      } as any)

      if (!savedAddress) return
    } else if (!selectedAddressId) {
      return
    }

    const success = await createPaymentIntent()
    if (success) {
      setStep('payment')
    }
  }

  const handlePaymentSuccess = async (paymentIntentId: string) => {
    // Set orderPlaced flag to prevent cart empty redirect
    setOrderPlaced(true)

    const orderNumber = await placeOrder(paymentIntentId)
    if (orderNumber) {
      // Navigate first, then refresh cart in background
      // This prevents race conditions with cart empty error redirecting to /cart
      router.push(`/checkout/confirmation?order=${orderNumber}`)
      // Refresh cart after navigation is initiated
      setTimeout(() => fetchCart(), 100)
    }
  }

  const selectedAddress = addresses.find(a => a.id === selectedAddressId)

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm mb-6">
          <Link href="/" className="text-gray-500 hover:text-gray-700">Home</Link>
          <span className="text-gray-400">/</span>
          <Link href="/cart" className="text-gray-500 hover:text-gray-700">Cart</Link>
          <span className="text-gray-400">/</span>
          <span className="text-gray-900">Checkout</span>
        </nav>

        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-6">Checkout</h1>

        <StepIndicator currentStep={step === 'processing' ? 'payment' : step} />

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg flex items-center justify-between">
            <span className="text-red-600">{error}</span>
            <button onClick={clearError} className="text-red-400 hover:text-red-600">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          {/* Main Content */}
          <div className="lg:col-span-7">
            {step === 'address' && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Shipping Address</h2>

                {/* Saved Addresses */}
                {addresses.length > 0 && (
                  <div className="space-y-3 mb-6">
                    {addresses.map((addr) => (
                      <label
                        key={addr.id}
                        className={`block p-4 border rounded-lg cursor-pointer transition-colors ${
                          selectedAddressId === addr.id && !useNewAddress
                            ? 'border-pink-500 bg-pink-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-start">
                          <input
                            type="radio"
                            name="address"
                            checked={selectedAddressId === addr.id && !useNewAddress}
                            onChange={() => {
                              setSelectedAddress(addr.id)
                              setUseNewAddress(false)
                            }}
                            className="mt-1 text-pink-600 focus:ring-pink-500"
                          />
                          <div className="ml-3">
                            <p className="font-medium text-gray-900">{addr.full_name}</p>
                            <p className="text-sm text-gray-600">{addr.address_line1}</p>
                            {addr.address_line2 && <p className="text-sm text-gray-600">{addr.address_line2}</p>}
                            <p className="text-sm text-gray-600">
                              {addr.city}, {addr.state} {addr.postal_code}
                            </p>
                            <p className="text-sm text-gray-600">{addr.phone}</p>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                )}

                {/* New Address Option */}
                <div className="border-t border-gray-200 pt-6">
                  <label
                    className={`block p-4 border rounded-lg cursor-pointer transition-colors ${
                      useNewAddress ? 'border-pink-500 bg-pink-50' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <input
                        type="radio"
                        name="address"
                        checked={useNewAddress}
                        onChange={() => {
                          setUseNewAddress(true)
                          setSelectedAddress(null)
                        }}
                        className="text-pink-600 focus:ring-pink-500"
                      />
                      <span className="ml-3 font-medium text-gray-900">
                        {addresses.length > 0 ? 'Add New Address' : 'Enter Shipping Address'}
                      </span>
                    </div>
                  </label>

                  {useNewAddress && (
                    <div className="mt-4">
                      <AddressForm address={formAddress} onChange={setFormAddress} />
                    </div>
                  )}
                </div>

                <button
                  onClick={handleContinueToPayment}
                  disabled={isLoading || (!selectedAddressId && !useNewAddress)}
                  className="mt-6 w-full py-3 bg-pink-600 text-white font-medium rounded-lg hover:bg-pink-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? 'Loading...' : 'Continue to Payment'}
                </button>
              </div>
            )}

            {step === 'payment' && clientSecret && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Details</h2>

                {/* Shipping Address Summary */}
                {selectedAddress && (
                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium text-gray-700">Shipping to:</h3>
                      <button
                        onClick={() => setStep('address')}
                        className="text-sm text-pink-600 hover:text-pink-700"
                      >
                        Change
                      </button>
                    </div>
                    <p className="text-sm text-gray-600">
                      {selectedAddress.full_name}, {selectedAddress.address_line1}, {selectedAddress.city}
                    </p>
                  </div>
                )}

                <Elements
                  stripe={stripePromise}
                  options={{
                    clientSecret,
                    appearance: {
                      theme: 'stripe',
                      variables: {
                        colorPrimary: '#db2777',
                      },
                    },
                  }}
                >
                  <PaymentForm onSuccess={handlePaymentSuccess} />
                </Elements>
              </div>
            )}

            {step === 'processing' && (
              <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-pink-600 border-t-transparent mx-auto mb-6" />
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Processing Your Order</h2>
                <p className="text-gray-600">Please wait while we confirm your payment...</p>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-5 mt-8 lg:mt-0">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>

              {isLoading && !summary ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                </div>
              ) : summary ? (
                <>
                  {/* Items */}
                  <div className="space-y-3 max-h-60 overflow-y-auto mb-4">
                    {summary.items.map((item: any, index: number) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          {item.product_name} x {item.quantity}
                        </span>
                        <span className="text-gray-900">
                          LKR {(parseFloat(item.variant_price) * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Coupon Input */}
                  <div className="border-t border-gray-200 pt-4 mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">Coupon Code</p>
                    {appliedCoupon ? (
                      <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                        <div>
                          <span className="font-mono font-semibold text-green-800">{appliedCoupon.code}</span>
                          <p className="text-xs text-green-600 mt-0.5">
                            {appliedCoupon.discount_type === 'percentage'
                              ? `${appliedCoupon.discount_value}% off`
                              : `LKR ${Number(appliedCoupon.discount_value).toLocaleString()} off`}
                          </p>
                        </div>
                        <button
                          onClick={removeCoupon}
                          className="text-green-600 hover:text-green-700 text-sm font-medium"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                          placeholder="Enter code"
                          className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 uppercase"
                        />
                        <button
                          onClick={() => applyCoupon(couponCode)}
                          disabled={!couponCode || couponLoading}
                          className="px-4 py-2 text-sm font-medium text-pink-600 border border-pink-600 rounded-lg hover:bg-pink-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {couponLoading ? '...' : 'Apply'}
                        </button>
                      </div>
                    )}
                    {couponError && (
                      <p className="text-xs text-red-600 mt-2">{couponError}</p>
                    )}
                  </div>

                  <div className="border-t border-gray-200 pt-4 space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="text-gray-900">LKR {summary.subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Shipping</span>
                      <span className={summary.shipping_cost === 0 ? 'text-green-600' : 'text-gray-900'}>
                        {summary.shipping_cost === 0 ? 'Free' : `LKR ${summary.shipping_cost.toLocaleString()}`}
                      </span>
                    </div>
                    {appliedCoupon && summary.discount_amount > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>Discount ({appliedCoupon.code})</span>
                        <span>-LKR {summary.discount_amount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-base font-semibold border-t border-gray-200 pt-3">
                      <span className="text-gray-900">Total</span>
                      <span className="text-gray-900">LKR {summary.grand_total.toLocaleString()}</span>
                    </div>
                    <div className="text-xs text-gray-500">
                      Payment will be processed in SGD: ${summary.grand_total_sgd.toFixed(2)}
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-gray-500">Loading order summary...</p>
              )}

              {/* Security Badges */}
              <div className="mt-6 pt-6 border-t border-gray-100">
                <div className="flex items-center justify-center gap-4 text-gray-400">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <p className="text-xs text-gray-400 text-center mt-2">
                  Secure Payment by Stripe
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
