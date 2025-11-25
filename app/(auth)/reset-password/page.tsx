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

function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  const { resetPassword, isLoading } = useCustomerAuthStore()

  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: '',
  })

  const [status, setStatus] = useState<'idle' | 'success' | 'error' | 'no-token'>('idle')
  const [message, setMessage] = useState('')
  const [passwordStrength, setPasswordStrength] = useState<string[]>([])
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  // Check for token
  useEffect(() => {
    if (!token) {
      setStatus('no-token')
    }
  }, [token])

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

    // Password validation
    const passwordErrors = validatePassword(formData.password)
    if (passwordErrors.length > 0) {
      errors.password = 'Password does not meet requirements'
    }

    // Confirm password
    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (!token || !validateForm()) return

    const result = await resetPassword(token, formData.password)

    if (result.success) {
      setStatus('success')
      // Redirect to login after 3 seconds
      setTimeout(() => {
        router.push('/login?password_reset=true')
      }, 3000)
    } else {
      setStatus('error')
      setMessage(result.error || 'Failed to reset password')
    }
  }

  // No token state
  if (status === 'no-token') {
    return (
      <div className="space-y-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full">
          <svg className="w-8 h-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-gray-900 font-playfair">
            Invalid Reset Link
          </h2>
          <p className="mt-2 text-gray-600">
            The password reset link is missing or invalid.
          </p>
        </div>

        <Alert variant="warning">
          Please request a new password reset link.
        </Alert>

        <div className="space-y-4">
          <Link href="/forgot-password">
            <Button fullWidth>
              Request New Reset Link
            </Button>
          </Link>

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

  // Success state
  if (status === 'success') {
    return (
      <div className="space-y-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full">
          <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <div>
          <h2 className="text-3xl font-bold text-gray-900 font-playfair">
            Password Reset Successful!
          </h2>
          <p className="mt-4 text-gray-600">
            Your password has been reset successfully.
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Redirecting you to login...
          </p>
        </div>

        <Link href="/login?password_reset=true">
          <Button variant="primary" size="lg">
            Go to Login
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-pink-100 rounded-full mb-6">
          <svg className="w-8 h-8 text-pink-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
          </svg>
        </div>

        <h2 className="text-3xl font-bold text-gray-900 font-playfair">
          Reset Your Password
        </h2>
        <p className="mt-2 text-gray-600">
          Please enter your new password below.
        </p>
      </div>

      {/* Error Alert */}
      {status === 'error' && (
        <Alert variant="error" onClose={() => setStatus('idle')}>
          {message}
        </Alert>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <Input
            label="New Password"
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder="Enter your new password"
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
          label="Confirm New Password"
          type="password"
          value={formData.confirmPassword}
          onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
          placeholder="Confirm your new password"
          required
          error={formErrors.confirmPassword}
          autoComplete="new-password"
          leftIcon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          }
        />

        <Button
          type="submit"
          fullWidth
          size="lg"
          isLoading={isLoading}
        >
          Reset Password
        </Button>
      </form>

      {/* Back to Login */}
      <div className="text-center">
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

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="flex justify-center items-center py-12">
        <div className="w-8 h-8 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <ResetPasswordForm />
    </Suspense>
  )
}
