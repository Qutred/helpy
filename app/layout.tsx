import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import I18nProvider from '@/components/I18nProvider';
import './globals.css';

const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-geist-sans',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
});

export const metadata: Metadata = {
  title: 'Helpy — AI transcripts & summaries for YouTube',
  description:
    'Paste any YouTube link and get a clean transcription or a short AI summary in seconds. Multilingual, fast, minimalist.',
  generator: 'v0.app',
  icons: {
    icon: [
      { url: '/favicon_32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/favicon_32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/favicon_32x32.png', type: 'image/png' },
    ],
    apple: '/favicon_32x32.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='uk' className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <I18nProvider>{children}</I18nProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  );
}
