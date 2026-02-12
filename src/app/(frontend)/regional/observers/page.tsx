import { getPayload } from 'payload'
import config from '@/payload.config'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/(frontend)/login/actions'
import type { Metadata } from 'next'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Assignment, Registrant, PollingStation, City } from '@/payload-types'

export const metadata: Metadata = { title: 'משקיפים באזור' }

export default async function RegionalObserversPage() {
  const user = await getCurrentUser()
  if (!user || !['admin', 'regional_observer'].includes(user.role)) {
    redirect('/login')
  }

  const committeeId =
    typeof user.assignedRegionalCommittee === 'string'
      ? user.assignedRegionalCommittee
      : user.assignedRegionalCommittee?.id

  const payload = await getPayload({ config: await config })

  // Get cities in this region
  const cities = committeeId
    ? await payload.find({
        collection: 'cities',
        where: { regionalCommittee: { equals: committeeId } },
        limit: 500,
      })
    : await payload.find({ collection: 'cities', limit: 500 })

  const cityIds = cities.docs.map((c) => c.id)

  // Get active assignments in these cities
  const assignments = await payload.find({
    collection: 'assignments',
    where: {
      status: { equals: 'active' },
      ...(cityIds.length > 0 ? { city: { in: cityIds } } : {}),
    },
    limit: 200,
    depth: 2,
  })

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Observers in Region</h1>
      <p className="text-sm text-muted-foreground">{assignments.totalDocs} active observers</p>

      <div className="space-y-2">
        {assignments.docs.map((assignment: Assignment) => {
          const registrant = assignment.registrant as Registrant
          const station = assignment.pollingStation as PollingStation
          const city = station.city as City

          return (
            <Card key={assignment.id}>
              <CardContent className="p-3 flex items-center gap-4 flex-wrap">
                <span className="text-sm font-medium">
                  {registrant.firstName} {registrant.lastName}
                </span>
                <span className="text-xs text-muted-foreground">{registrant.phone}</span>
                <span className="font-mono text-xs">#{station.stationNumber}</span>
                <span className="text-xs text-muted-foreground">{city.name}</span>
                <Badge variant="outline">{assignment.shift}</Badge>
                {assignment.arrivedAt ? (
                  <Badge variant="default">Arrived</Badge>
                ) : (
                  <Badge variant="secondary">Not arrived</Badge>
                )}
              </CardContent>
            </Card>
          )
        })}
        {assignments.docs.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">
            No active observers in this region
          </p>
        )}
      </div>
    </div>
  )
}
