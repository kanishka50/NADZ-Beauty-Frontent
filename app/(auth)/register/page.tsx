'use client'

import { useState, FormEvent, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button, Input, Alert } from '@/components/ui'
import { useCustomerAuthStore } from '@/lib/stores/customerAuthStore'

// Password validation helper
const validatePassword = (password: string) => {
  const errors: string[] = []
  if (password.length < 8) errors.push('At least 8 characters')
  if (!/[a-zA-Z]/.test(password)) errors.push('At least one letter')
  if (!/\d/.test(password)) errors.push('At least one number')
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) errors.push('At least one special character')
  return errors
}

function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirect') || '/'

  const { register, isLoading, error, clearError, isAuthenticated } = useCustomerAuthStore()

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  })

  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [passwordStrength, setPasswordStrength] = useState<string[]>([])
  const [registrationSuccess, setRegistrationSuccess] = useState(false)

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push(redirectTo)
    }
  }, [isAuthenticated, router, redirectTo])

  // Clear errors when form changes
  useEffect(() => {
    clearError()
    setFormErrors({})
  }, [formData.email]) // eslint-disable-line react-hooks/exhaustive-deps

  // Update password strength as user types
  useEffect(() => {
    if (formData.password) {
      setPasswordStrength(validatePassword(formData.password))
    } else {
      setPasswordStrength([])
    }
  }, [formData.password])

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}

    // Full name validation
    if (formData.fullName.trim().length < 2) {
      errors.fullName = 'Name must be at least 2 characters'
    } else if (!/^[a-zA-Z\s\-']+$/.test(formData.fullName.trim())) {
      errors.fullName = 'Name can only contain letters, spaces, hyphens, and apostrophes'
    }

    // Email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address'
    }

    // Phone validation (Sri Lanka format)
    if (formData.phone) {
      const cleanPhone = formData.phone.replace(/[\s-]/g, '')
      const validPhone = /^(\+94|94|0)\d{9}$/.test(cleanPhone)
      if (!validPhone) {
        errors.phone = 'Please enter a valid Sri Lankan phone number'
      }
    }

    // Password validation
    const passwordErrors = validatePassword(formData.password)
    if (passwordErrors.length > 0) {
      errors.password = 'Password does not meet requirements'
    }

    // Confirm password
    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match'
    }

    // Terms acceptance
    if (!formData.acceptTerms) {
      errors.acceptTerms = 'You must accept the terms and conditions'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    const success = await register({
      full_name: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: formData.phone ? formData.phone.replace(/[\s-]/g, '') : undefined,
      password: formData.password,
    })

    if (success) {
      setRegistrationSuccess(true)
    }
  }

  // Show success message after registration
  if (registrationSuccess) {
    return (
      <div className="space-y-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full">
          <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <div>
          <h2 className="text-3xl font-bold text-gray-900 font-playfair">
            Check Your Email
          </h2>
          <p className="mt-4 text-gray-600">
            We&apos;ve sent a verification link to <span className="font-medium text-gray-900">{formData.email}</span>
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Please click the link in the email to verify your account and complete registration.
          </p>
        </div>

        <div className="space-y-4">
          <Alert variant="info">
            Can&apos;t find the email? Check your spam folder or request a new verification link.
          </Alert>

          <Link
            href="/login"
            className="inline-flex items-center text-pink-600 hover:text-pink-700 font-medium"
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 font-playfair">
          Create Account
        </h2>
        <p className="mt-2 text-gray-600">
          Join NADZ Beauty and discover premium cosmetics
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="error" onClose={clearError}>
          {error}
        </Alert>
      )}

      {/* Register Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Full Name"
          type="text"
          value={formData.fullName}
          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
          placeholder="Enter your full name"
          required
          error={formErrors.fullName}
          autoComplete="name"
          leftIcon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          }
        />

        <Input
          label="Email Address"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          placeholder="you@example.com"
          required
          error={formErrors.email}
          autoComplete="email"
          leftIcon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
            </svg>
          }
        />

        <Input
          label="Phone Number (Optional)"
          type="tel"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          placeholder="+94 77 123 4567"
          error={formErrors.phone}
          helperText="Sri Lanka format: +94xxxxxxxxx, 0xxxxxxxxx"
          autoComplete="tel"
          leftIcon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          }
        />

        <div>
          <Input
            label="Password"
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder="Create a strong password"
            required
            error={formErrors.password}
            autoComplete="new-password"
            leftIcon={
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            }
          />

          {/* Password Requirements */}
          {formData.password && (
            <div className="mt-2 space-y-1">
              <p className="text-xs text-gray-500 font-medium">Password requirements:</p>
              <ul className="text-xs space-y-0.5">
                {['At least 8 characters', 'At least one letter', 'At least one number', 'At least one special character'].map((req) => {
                  const isMet = !passwordStrength.includes(req)
                  return (
                    <li key={req} className={`flex items-center gap-1.5 ${isMet ? 'text-green-600' : 'text-gray-400'}`}>
                      {isMet ? (
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01" />
                        </svg>
                      )}
                      {req}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>

        <Input
          label="Confirm Password"
          type="password"
          value={formData.confirmPassword}
          onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
          placeholder="Confirm your password"
          required
          error={formErrors.confirmPassword}
          autoComplete="new-password"
          leftIcon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          }
        />

        {/* Terms Acceptance */}
        <div>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.acceptTerms}
              onChange={(e) => setFormData({ ...formData, acceptTerms: e.target.checked })}
              className="mt-1 h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-600">
              I agree to the{' '}
              <Link href="/terms" className="text-pink-600 hover:underline">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link href="/privacy" className="text-pink-600 hover:underline">
                Privacy Policy
              </Link>
            </span>
          </label>
          {formErrors.acceptTerms && (
            <p className="mt-1 text-sm text-red-600">{formErrors.acceptTerms}</p>
          )}
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          fullWidth
          size="lg"
          isLoading={isLoading}
        >
          Create Account
        </Button>
      </form>

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-white text-gray-500">Already have an account?</span>
        </div>
      </div>

      {/* Login Link */}
      <div className="text-center">
        <Link
          href={`/login${redirectTo !== '/' ? `?redirect=${encodeURIComponent(redirectTo)}` : ''}`}
          className="inline-flex items-center justify-center w-full px-6 py-3 text-sm font-medium text-pink-600 bg-pink-50 rounded-lg hover:bg-pink-100 transition-colors duration-200"
        >
          Sign In Instead
        </Link>
      </div>
    </div>
  )
}

export default function RegisterPage() {
  return (
    <Suspense fallback={
      <div className="flex justify-center items-center py-12">
        <div className="w-8 h-8 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <RegisterForm />
    </Suspense>
  )
}
