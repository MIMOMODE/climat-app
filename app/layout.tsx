import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ToastContainer } from '@/components/toast'
import { ThemeProvider } from '@/app/providers'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'Climat',
  icons: {
    icon: [
      {
        url: '/seven-icon-light-32x32.svg',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/seven-icon-dark-32x32.svg',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/seven-icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

function Body({ children }: { children: React.ReactNode }) {
  return (
    <body className="font-sans antialiased" suppressHydrationWarning>
      {children}
      <ToastContainer />
      <Analytics />
    </body>
  )
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <Body>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </Body>
    </html>
  )
}
