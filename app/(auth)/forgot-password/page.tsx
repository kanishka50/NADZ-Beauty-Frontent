'use client'

import { useState, FormEvent } from 'react'
import Link from 'next/link'
import { Button, Input, Alert } from '@/components/ui'
import { useCustomerAuthStore } from '@/lib/stores/customerAuthStore'

export default function ForgotPasswordPage() {
  const { forgotPassword, isLoading } = useCustomerAuthStore()

  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (!email) return

    const result = await forgotPassword(email)

    if (result.success) {
      setStatus('success')
      setMessage(result.message || 'Password reset instructions have been sent to your email.')
    } else {
      setStatus('error')
      setMessage(result.error || 'Failed to send reset instructions')
    }
  }

  // Success state
  if (status === 'success') {
    return (
      <div className="space-y-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full">
          <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>

        <div>
          <h2 className="text-3xl font-bold text-gray-900 font-playfair">
            Check Your Email
          </h2>
          <p className="mt-4 text-gray-600">
            We&apos;ve sent password reset instructions to:
          </p>
          <p className="mt-1 font-medium text-gray-900">{email}</p>
        </div>

        <Alert variant="info">
          If you don&apos;t see the email, check your spam folder. The link will expire in 1 hour.
        </Alert>

        <div className="space-y-4">
          <Button
            onClick={() => {
              setStatus('idle')
              setEmail('')
            }}
            variant="outline"
            fullWidth
          >
            Try Different Email
          </Button>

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
        <div className="inline-flex items-center justify-center w-16 h-16 bg-pink-100 rounded-full mb-6">
          <svg className="w-8 h-8 text-pink-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
          </svg>
        </div>

        <h2 className="text-3xl font-bold text-gray-900 font-playfair">
          Forgot Password?
        </h2>
        <p className="mt-2 text-gray-600">
          No worries! Enter your email and we&apos;ll send you reset instructions.
        </p>
      </div>

      {/* Error Alert */}
      {status === 'error' && (
        <Alert variant="error" onClose={() => setStatus('idle')}>
          {message}
        </Alert>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your registered email"
          required
          autoComplete="email"
          leftIcon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
            </svg>
          }
        />

        <Button
          type="submit"
          fullWidth
          size="lg"
          isLoading={isLoading}
        >
          Send Reset Instructions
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

      {/* Help text */}
      <div className="text-center text-sm text-gray-500">
        <p>
          Remember your password?{' '}
          <Link href="/login" className="text-pink-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
