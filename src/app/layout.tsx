import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/layout/Navbar'
import DemoBanner from '@/components/layout/DemoBanner'
import Footer from '@/components/layout/Footer'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  // Every page had the same title and no address to resolve links against,
  // so a shared link showed nothing and every result looked identical.
  metadataBase: new URL(site.url),
  title: {
    default: site.name,
    // Pages set their own title; this frames it. Child segments only.
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: site.locale,
    title: site.name,
    description: site.description,
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: site.name,
    description: site.description,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen flex flex-col bg-cream">
        <DemoBanner />
        <Navbar />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
