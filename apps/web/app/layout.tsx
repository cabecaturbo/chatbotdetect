import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ChatbotDetect - Bulk Chatbot Detection',
  description: 'Detect chatbots across multiple websites with confidence scoring and detailed analysis.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}

