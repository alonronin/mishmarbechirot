import React from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/(frontend)/login/actions'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

const navItems = [
  { href: '/hq', label: 'Dashboard' },
  { href: '/hq/reports', label: 'Reports' },
  { href: '/hq/inspections', label: 'Inspections' },
  { href: '/hq/alerts', label: 'Alerts' },
  { href: '/hq/stations', label: 'Stations' },
  { href: '/hq/call-log', label: 'Call Log' },
]

export default async function HQLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  if (!user || !['admin', 'hq_operator'].includes(user.role)) {
    redirect('/login')
  }

  return (
    <div className="flex h-screen">
      <aside className="w-56 shrink-0 border-r bg-muted/30 flex flex-col">
        <div className="p-4 font-bold text-lg">HQ War Room</div>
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
