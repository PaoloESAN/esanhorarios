import type { ReactNode } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { ThemeProvider } from 'next-themes'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider defaultTheme="system" attribute="class" enableSystem>
      {children}
      <Analytics />
    </ThemeProvider>
  )
}
