import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Inter, Lexend } from 'next/font/google';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { getAllCategories } from '@/lib/tools';
import { site } from '@/lib/site';
import './globals.css';

// Self-hosted via next/font — no external font request, no FOUT.
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

// Geometric display face for headings — distinct from body copy, used on
// the hero <h1> and other large tracking-heading text.
const lexend = Lexend({
  subsets: ['latin'],
  variable: '--font-lexend',
  display: 'swap',
  weight: ['600', '700'],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  keywords: [
    'AI detector',
    'AI content detector',
    'AI checker',
    'AI detection tools',
    'best AI detector',
    'free AI detector',
    'ChatGPT detector',
    'AI writing detection',
    'plagiarism checker',
  ],
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: 'en_US',
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    url: '/',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: site.name }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: ['/og.png'],
  },
  icons: {
    icon: '/favicon.svg',
    apple: '/favicon.svg',
  },
};

/** Site-wide WebSite + Organization JSON-LD (rendered once in the root layout). */
const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${site.url}/#website`,
      name: site.name,
      alternateName: site.tagline,
      url: `${site.url}/`,
      description: site.description,
      inLanguage: 'en',
      publisher: { '@id': `${site.url}/#organization` },
    },
    {
      '@type': 'Organization',
      '@id': `${site.url}/#organization`,
      name: site.name,
      url: `${site.url}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${site.url}/favicon.svg`,
      },
      email: site.contactEmail,
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>): React.JSX.Element {
  return (
    <html lang="en" className={`${inter.variable} ${lexend.variable}`}>
      <body className="flex min-h-screen flex-col">
        <script
          type="application/ld+json"
          // Static, build-time data — serialized once, no user input involved.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter categories={getAllCategories()} />
      </body>
    </html>
  );
}
