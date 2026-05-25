import type { Metadata } from 'next'
import { Syne, Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '600', '700', '800'],
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['300', '400', '500', '600'],
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '500'],
})

export const metadata: Metadata = {
  title: 'CQI — Customer Quality Index',
  description: 'Institutional-grade diagnostic for Shopify brands.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${syne.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-cqi-bg text-cqi-text font-body antialiased">
        <div className="min-h-screen flex flex-col">
          <main className="flex-1 px-6 md:px-10 py-10 max-w-[1200px] w-full mx-auto">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}
