import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
})

export const metadata: Metadata = {
  title: 'NADZ Beauty - Premium Cosmetics for Tropical Climates',
  description: 'Discover French elegance meets tropical skincare. Premium cosmetics curated for Asian skin tones and humid climates.',
  keywords: 'cosmetics, beauty, skincare, makeup, Singapore, Sri Lanka, tropical skincare',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}
