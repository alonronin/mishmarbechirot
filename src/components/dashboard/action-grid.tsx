import { Card, CardContent } from '@/components/ui/card'

const actions = [
  { href: 'report', label: 'דיווח למטה', icon: '📋' },
  { href: 'inspection', label: 'ביקורת', icon: '🔍' },
  { href: 'messages', label: 'הודעות', icon: '💬' },
  { href: 'results', label: 'תוצאות', icon: '📊' },
]

export function ActionGrid({ basePath, unreadCount }: { basePath: string; unreadCount: number }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {actions.map((action) => (
        <a key={action.href} href={`${basePath}/${action.href}`}>
          <Card className="transition-colors hover:bg-muted">
            <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
              <span className="text-3xl">{action.icon}</span>
              <span className="text-sm font-medium">{action.label}</span>
              {action.href === 'messages' && unreadCount > 0 && (
                <span className="rounded-full bg-destructive px-2 py-0.5 text-xs text-destructive-foreground">
                  {unreadCount}
                </span>
              )}
            </CardContent>
          </Card>
        </a>
      ))}
    </div>
  )
}
