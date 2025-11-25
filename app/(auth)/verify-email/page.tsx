'use client'

import { useEffect, useState, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button, Alert, Spinner } from '@/components/ui'
import { useCustomerAuthStore } from '@/lib/stores/customerAuthStore'

function VerifyEmailContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  const { verifyEmail, resendVerification } = useCustomerAuthStore()

  const [status, setStatus] = useState<'verifying' | 'success' | 'error' | 'no-token'>('verifying')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [resendEmail, setResendEmail] = useState('')
  const [resendStatus, setResendStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [resendMessage, setResendMessage] = useState('')

  useEffect(() => {
    if (!token) {
      setStatus('no-token')
      return
    }

    const verify = async () => {
      const result = await verifyEmail(token)
      if (result.success) {
        setStatus('success')
        // Redirect to login after 3 seconds
        setTimeout(() => {
          router.push('/login?verified=true')
        }, 3000)
      } else {
        setStatus('error')
        setErrorMessage(result.error || 'Verification failed')
      }
    }

    verify()
  }, [token, verifyEmail, router])

  const handleResendVerification = async () => {
    if (!resendEmail) return

    setResendStatus('sending')
    const result = await resendVerification(resendEmail)

    if (result.success) {
      setResendStatus('sent')
      setResendMessage('Verification email sent! Check your inbox.')
    } else {
      setResendStatus('error')
      setResendMessage(result.error || 'Failed to send verification email')
    }
  }

  // Verifying state
  if (status === 'verifying') {
    return (
      <div className="space-y-8 text-center">
        <Spinner size="lg" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900 font-playfair">
            Verifying Your Email
          </h2>
          <p className="mt-2 text-gray-600">
            Please wait while we verify your email address...
          </p>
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
            Email Verified!
          </h2>
          <p className="mt-4 text-gray-600">
            Your email has been verified successfully.
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Redirecting you to login...
          </p>
        </div>

        <Link href="/login?verified=true">
          <Button variant="primary" size="lg">
            Go to Login
          </Button>
        </Link>
      </div>
    )
  }

  // No token state
  if (status === 'no-token') {
    return (
      <div className="space-y-8">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full">
            <svg className="w-8 h-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>

          <h2 className="mt-6 text-2xl font-bold text-gray-900 font-playfair">
            Missing Verification Link
          </h2>
          <p className="mt-2 text-gray-600">
            No verification token found. Please check your email for the verification link.
          </p>
        </div>

        {/* Resend verification form */}
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-sm font-medium text-gray-900 mb-4">
            Need a new verification email?
          </h3>

          {resendStatus === 'sent' ? (
            <Alert variant="success">{resendMessage}</Alert>
          ) : (
            <div className="space-y-4">
              {resendStatus === 'error' && (
                <Alert variant="error">{resendMessage}</Alert>
              )}
              <input
                type="email"
                value={resendEmail}
                onChange={(e) => setResendEmail(e.target.value)}
                placeholder="Enter your email address"
                className="block w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:border-pink-500 focus:ring-2 focus:ring-pink-500 focus:ring-opacity-20 focus:outline-none"
              />
              <Button
                onClick={handleResendVerification}
                isLoading={resendStatus === 'sending'}
                fullWidth
              >
                Resend Verification Email
              </Button>
            </div>
          )}
        </div>

        <div className="text-center">
          <Link
            href="/login"
            className="text-pink-600 hover:text-pink-700 font-medium"
          >
            Back to Login
          </Link>
        </div>
      </div>
    )
  }

  // Error state
  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full">
          <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>

        <h2 className="mt-6 text-2xl font-bold text-gray-900 font-playfair">
          Verification Failed
        </h2>
        <p className="mt-2 text-gray-600">
          {errorMessage}
        </p>
      </div>

      <Alert variant="error">
        The verification link may be expired or invalid. Please request a new verification email.
      </Alert>

      {/* Resend verification form */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-sm font-medium text-gray-900 mb-4">
          Request a new verification email
        </h3>

        {resendStatus === 'sent' ? (
          <Alert variant="success">{resendMessage}</Alert>
        ) : (
          <div className="space-y-4">
            {resendStatus === 'error' && (
              <Alert variant="error">{resendMessage}</Alert>
            )}
            <input
              type="email"
              value={resendEmail}
              onChange={(e) => setResendEmail(e.target.value)}
              placeholder="Enter your email address"
              className="block w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:border-pink-500 focus:ring-2 focus:ring-pink-500 focus:ring-opacity-20 focus:outline-none"
            />
            <Button
              onClick={handleResendVerification}
              isLoading={resendStatus === 'sending'}
              fullWidth
            >
              Resend Verification Email
            </Button>
          </div>
        )}
      </div>

      <div className="text-center space-y-2">
        <Link
          href="/login"
          className="block text-pink-600 hover:text-pink-700 font-medium"
        >
          Back to Login
        </Link>
        <Link
          href="/register"
          className="block text-sm text-gray-500 hover:text-gray-700"
        >
          Create a new account
        </Link>
      </div>
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="flex justify-center items-center py-12">
        <div className="w-8 h-8 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  )
}
