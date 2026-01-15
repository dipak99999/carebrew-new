import type { Metadata } from 'next'
import { Inter, Outfit } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'CareBrew+ | Healthcare Technology Platform',
  description: 'Transform healthcare delivery with CareBrew+ - Blockchain-based Medical Tourism Platform and comprehensive Hospital Management System. Trusted by 500+ healthcare providers worldwide.',
  keywords: 'healthcare technology, hospital management system, medical tourism, blockchain healthcare, HMS, FHIR, HL7, healthcare platform',
  authors: [{ name: 'CareBrew+ Healthcare Technologies' }],
  openGraph: {
    title: 'CareBrew+ | Healthcare Technology Platform',
    description: 'Transform healthcare delivery with CareBrew+ - Blockchain-based Medical Tourism Platform and Hospital Management System.',
    type: 'website',
    images: [
      {
        url: 'https://lovable.dev/opengraph-image-p98pqg.png',
        width: 1200,
        height: 630,
      }
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@CareBrewPlus',
    images: ['https://lovable.dev/opengraph-image-p98pqg.png'],
  },
  alternates: {
    canonical: 'https://carebrew.com',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`} suppressHydrationWarning>
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
