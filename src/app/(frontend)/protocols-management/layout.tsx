import React from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/(frontend)/login/actions'

export default async function ProtocolsManagementLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()
  if (!user || user.role !== 'admin') {
    redirect('/login')
  }

  return (
    <div className="min-h-screen">
      <header className="border-b bg-muted/30 px-6 py-3">
        <div className="flex items-center gap-6">
          <h2 className="text-lg font-semibold">Protocol Management</h2>
          <nav className="flex gap-4">
            <Link href="/protocols-management" className="text-sm hover:underline">
              Dashboard
            </Link>
            <Link href="/protocols-management/reviewers" className="text-sm hover:underline">
              Reviewers
            </Link>
          </nav>
        </div>
      </header>
      <main className="p-6">{children}</main>
    </div>
  )
}
