import React from 'react'
import type { Metadata } from 'next'

import { DirectionProvider } from '@/components/ui/direction'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/sonner'

import './styles.css'

const APP_LANG = 'he' as const
const APP_DIR = 'rtl' as const

export const metadata: Metadata = {
  title: {
    default: 'משמר בחירות',
    template: '%s | משמר בחירות',
  },
  description: 'מערכת ניהול משקיפים לבחירות',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang={APP_LANG} dir={APP_DIR} suppressHydrationWarning>
      <body>
        <DirectionProvider dir={APP_DIR}>
          <ThemeProvider>
            <main>{children}</main>
            <Toaster />
          </ThemeProvider>
        </DirectionProvider>
      </body>
    </html>
  )
}
