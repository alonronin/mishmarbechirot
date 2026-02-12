import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Metadata } from 'next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { CallForm } from './call-form'
import type { HqMessage, Registrant, User } from '@/payload-types'

export const metadata: Metadata = { title: 'יומן שיחות' }

export default async function CallLogPage() {
  const payload = await getPayload({ config: await config })

  // Get registrants to populate observer search
  const registrants = await payload.find({
    collection: 'registrants',
    where: { status: { in: ['verified', 'approved'] } },
    limit: 500,
  })

  const observers = registrants.docs.map((r) => ({
    id: r.id,
    firstName: r.firstName,
    lastName: r.lastName,
    phone: r.phone,
  }))

  // Get recent call log messages
  const calls = await payload.find({
    collection: 'hq-messages',
    where: {
      direction: { equals: 'to_observer' },
      content: { contains: '[Call Log]' },
    },
    sort: '-createdAt',
    limit: 50,
    depth: 1,
  })

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Call Log</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Log a Call</CardTitle>
        </CardHeader>
        <CardContent>
          <CallForm observers={observers} />
        </CardContent>
      </Card>

      <Separator />

      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Recent Calls</h2>
        {calls.docs.map((call: HqMessage) => {
          const registrant = call.registrant as Registrant
          const sentBy = call.sentBy as User | null

          return (
            <Card key={call.id}>
              <CardContent className="p-3 flex items-center gap-4">
                <span className="text-sm font-medium">
                  {registrant.firstName} {registrant.lastName}
                </span>
                <span className="text-xs text-muted-foreground">{registrant.phone}</span>
                <span className="text-sm flex-1">{call.content.replace('[Call Log] ', '')}</span>
                {sentBy && (
                  <Badge variant="outline">
                    {sentBy.firstName} {sentBy.lastName}
                  </Badge>
                )}
                <span className="text-xs text-muted-foreground">
                  {new Date(call.createdAt).toLocaleString('he-IL')}
                </span>
              </CardContent>
            </Card>
          )
        })}
        {calls.docs.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">No calls logged yet</p>
        )}
      </div>
    </div>
  )
}
