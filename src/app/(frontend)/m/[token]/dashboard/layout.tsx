import React from 'react'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-lg p-4 py-6">{children}</div>
}
