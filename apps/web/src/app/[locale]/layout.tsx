import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AuthProvider } from '@/contexts/AuthContext';
import QueryProvider from '@/components/providers/QueryProvider';
import { Toaster } from 'react-hot-toast';
import '../globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'WP Tours & Travels | Premium Sri Lanka Travel Booking',
    template: '%s | WP Tours & Travels',
  },
  description: 'Experience Sri Lanka in premium luxury. We offer custom tour packages, professional guided travel, luxury transport, and handpicked 5-star hotel bookings across Sigiriya, Ella, Galle, and Yala.',
  keywords: ['Sri Lanka Travel', 'Luxury Tour Sri Lanka', 'WP Tours Galle', 'Sigiriya Lion Rock', 'Ella train ride', 'Yala safari leopard'],
  authors: [{ name: 'WP Tours & Travels' }],
  metadataBase: new URL('https://wptours.com'),
  openGraph: {
    title: 'WP Tours & Travels | Premium Sri Lanka Travel Booking',
    description: 'Bespoke guided travel across the tropical paradise of Sri Lanka.',
    url: 'https://wptours.com',
    siteName: 'WP Tours & Travels',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?auto=format&fit=crop&q=80&w=1200',
        width: 1200,
        height: 630,
        alt: 'WP Tours Sri Lanka',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'WP Tours & Travels | Premium Sri Lanka Travel Booking',
    description: 'Bespoke guided travel across Sri Lanka.',
    images: ['https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?auto=format&fit=crop&q=80&w=1200'],
  },
};

export default async function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const messages = await getMessages();

  return (
    <html lang={locale} className={`${inter.variable} ${playfair.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased text-gray-200 bg-black selection:bg-gold/30 selection:text-white">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <QueryProvider>
            <ThemeProvider>
              <AuthProvider>
                {children}
                <Toaster position="bottom-right" reverseOrder={false} />
              </AuthProvider>
            </ThemeProvider>
          </QueryProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
