import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Limón y Sal Viandas | Pedidos por WhatsApp',
  description:
    'Pedí tus viandas del día, ensaladas, tartas, sándwiches y cosas dulces en Limón y Sal Viandas (España 187).',
  icons: {
    icon: '/logo.webp',
    apple: '/logo.webp',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#202c33',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className="dark bg-[#0b141a]">
      <body className="font-[Segoe_UI,Helvetica_Neue,Helvetica,Arial,sans-serif,Apple_Color_Emoji,Segoe_UI_Emoji,Noto_Color_Emoji] antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}