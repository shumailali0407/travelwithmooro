import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'sonner';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { Navbar } from '@/components/layout/Navbar';
import { PublicShell } from '@/components/layout/PublicShell';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

const siteName = 'Travel With Mooro';
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://travelwithmooro.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} | Premium Northern Pakistan Tours & Adventures`,
    template: `%s | ${siteName}`,
  },
  description:
    'Discover the breathtaking beauty of Northern Pakistan with Travel With Mooro. Premium tours to Hunza, Skardu, Fairy Meadows, Swat, Naran Kaghan & more. Book your adventure today!',
  keywords: [
    'northern pakistan tours', 'hunza tours', 'skardu tours', 'fairy meadows trek',
    'pakistan adventure travel', 'gilgit baltistan tours', 'naran kaghan', 'swat valley tours',
    'travel with mooro', 'pakistan trekking', 'k2 base camp', 'karakoram highway',
  ],
  authors: [{ name: 'Travel With Mooro', url: siteUrl }],
  creator: 'Travel With Mooro',
  publisher: 'Travel With Mooro',
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName,
    title: `${siteName} | Premium Northern Pakistan Tours`,
    description: 'Discover the breathtaking beauty of Northern Pakistan. Premium adventure tours to Hunza, Skardu, Fairy Meadows & more.',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: siteName }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteName} | Premium Northern Pakistan Tours`,
    description: 'Discover the breathtaking beauty of Northern Pakistan. Premium adventure tours.',
    images: ['/og-image.jpg'],
    creator: '@travelwithmooro',
  },
  icons: { icon: [{ url: '/favicon.ico' }] },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#030712' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} enableColorScheme={false} disableTransitionOnChange={false}>
          <ScrollProgressBar />
          <Navbar />
          <main>{children}</main>
          <PublicShell />
          <Toaster position="top-right" richColors toastOptions={{ style: { borderRadius: '12px' } }} />
          <Analytics />
          <SpeedInsights />
        </ThemeProvider>
      </body>
    </html>
  );
}
