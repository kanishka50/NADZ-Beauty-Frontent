'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useAuthStore } from '@/lib/stores/authStore'
import { useRouter } from 'next/navigation'
import ProtectedRoute from '@/components/admin/ProtectedRoute'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { admin, logout } = useAuthStore()

  // Don't show layout on login page
  if (pathname === '/admin/login') {
    return <>{children}</>
  }

  const handleLogout = () => {
    logout()
    router.push('/admin/login')
  }

  const navigation = [
    { name: 'Dashboard', href: '/admin/dashboard' },
    { name: 'Products', href: '/admin/products' },
    { name: 'Inventory', href: '/admin/inventory' },
    { name: 'Categories', href: '/admin/categories' },
    { name: 'Brands', href: '/admin/brands' },
    { name: 'Orders', href: '/admin/orders' },
    { name: 'Reviews', href: '/admin/reviews' },
    { name: 'Coupons', href: '/admin/coupons' },
    { name: 'Reports', href: '/admin/reports' },
    { name: 'Settings', href: '/admin/settings' },
  ]

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-100">
        {/* Header */}
        <header className="bg-white shadow">
          <div className="container-custom">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <Link href="/admin/dashboard" className="text-xl font-bold text-pink-600">
                  NADZ Beauty Admin
                </Link>
              </div>

              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-700">
                  {admin?.name}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Navigation */}
        <nav className="bg-white border-b">
          <div className="container-custom">
            <div className="flex space-x-8 h-12 items-center">
              {navigation.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-pink-600 border-b-2 border-pink-600'
                        : 'text-gray-600 hover:text-pink-600'
                    }`}
                  >
                    {item.name}
                  </Link>
                )
              })}
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="py-10">
          <div className="container-custom">
            {children}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
