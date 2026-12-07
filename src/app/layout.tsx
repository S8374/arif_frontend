import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Geist, Geist_Mono } from 'next/font/google';
import { Providers } from '@/components/shared/providers';
import { siteConfig } from '@/config/site';
import { baseOpenGraph, brandNames, defaultSeo, seoKeywords } from '@/config/seo';
import './globals.css';

const sans = Geist({ variable: '--font-sans', subsets: ['latin'] });
const mono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });
const serif = Cormorant_Garamond({ variable: '--font-serif', subsets: ['latin'], weight: ['500', '600', '700'] });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: defaultSeo.title, template: `%s · ${brandNames.primary}` },
  description: defaultSeo.description,
  applicationName: brandNames.primary,
  keywords: seoKeywords,
  category: 'shopping',
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  openGraph: { ...baseOpenGraph, title: defaultSeo.title, description: defaultSeo.description },
  twitter: { card: 'summary_large_image', title: defaultSeo.title, description: defaultSeo.description, images: ['/logo.png'] },
  // Google Search Console ownership: set GOOGLE_SITE_VERIFICATION at build time.
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col bg-background text-foreground" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
