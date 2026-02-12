import { getCurrentUser } from '@/app/(frontend)/login/actions'
import { redirect } from 'next/navigation'

export default async function TelemarketingLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  if (!user || (user.role !== 'telemarketer' && user.role !== 'admin')) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card px-6 py-3 flex items-center justify-between">
        <h1 className="text-lg font-semibold">Telemarketing</h1>
        <div className="text-sm text-muted-foreground">
          {user.firstName} {user.lastName} ({user.role})
        </div>
      </header>
      <div className="p-6">{children}</div>
    </div>
  )
}
