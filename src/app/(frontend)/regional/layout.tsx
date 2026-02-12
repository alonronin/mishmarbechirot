import React from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/(frontend)/login/actions'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

const navItems = [
  { href: '/regional', label: 'Dashboard' },
  { href: '/regional/reports', label: 'Reports' },
  { href: '/regional/cities', label: 'Cities' },
  { href: '/regional/stations', label: 'Stations' },
  { href: '/regional/observers', label: 'Observers' },
]

export default async function RegionalLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  if (!user || !['admin', 'regional_observer'].includes(user.role)) {
    redirect('/login')
  }

  return (
    <div className="flex h-screen">
      <aside className="w-56 shrink-0 border-r bg-muted/30 flex flex-col">
        <div className="p-4 font-bold text-lg">Regional</div>
        <Separator />
        <nav className="flex flex-col gap-1 p-2 flex-1">
          {navItems.map((item) => (
            <Button key={item.href} variant="ghost" className="justify-start" asChild>
              <Link href={item.href}>{item.label}</Link>
            </Button>
          ))}
        </nav>
        <Separator />
        <div className="p-3 text-xs text-muted-foreground">
          {user.firstName} {user.lastName}
        </div>
      </aside>
      <div className="flex-1 overflow-auto">{children}</div>
    </div>
  )
}
