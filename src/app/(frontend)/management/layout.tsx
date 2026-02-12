import React from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/(frontend)/login/actions'

const navItems = [
  { href: '/management', label: 'Dashboard' },
  { href: '/management/registrants', label: 'Registrants' },
  { href: '/management/cities', label: 'Cities' },
  { href: '/management/assignment-levels', label: 'Assignment Levels' },
  { href: '/management/blocked-cities', label: 'Blocked Cities' },
  { href: '/management/waiting-list', label: 'Waiting List' },
]

export default async function ManagementLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  if (!user || user.role !== 'admin') {
    redirect('/login')
  }

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-e bg-muted/30 p-4">
        <h2 className="mb-4 text-lg font-semibold">Management</h2>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  )
}
