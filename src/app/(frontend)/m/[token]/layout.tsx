import React from 'react'

export default function ObserverLayout({ children }: { children: React.ReactNode }) {
  return (
    <div dir="rtl" lang="he">
      {children}
    </div>
  )
}
