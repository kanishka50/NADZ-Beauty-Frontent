import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fdf4f5',
          100: '#fce8eb',
          200: '#f9d4da',
          300: '#f4b0bc',
          400: '#ec7f95',
          500: '#e15374',
          600: '#cc335d',
          700: '#ac244c',
          800: '#8f2144',
          900: '#7a1f3e',
        },
        secondary: {
          50: '#f5f7fa',
          100: '#eaeef4',
          200: '#d0dae7',
          300: '#a8bbd2',
          400: '#7997b9',
          500: '#577aa1',
          600: '#436187',
          700: '#374e6e',
          800: '#30435c',
          900: '#2b3a4e',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-playfair)', 'serif'],
      },
    },
  },
  plugins: [],
}
export default config
