import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Metadata } from 'next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const metadata: Metadata = { title: 'ניהול' }

export default async function ManagementDashboard() {
  const payload = await getPayload({ config: await config })

  const registrantStatuses = [
    'pending_sms',
    'verified',
    'approved',
    'frozen',
    'cannot',
    'review',
  ] as const

  const registrantCounts = await Promise.all(
    registrantStatuses.map(async (status) => {
      const result = await payload.count({
        collection: 'registrants',
        where: { status: { equals: status } },
      })
      return { status, count: result.totalDocs }
    }),
  )

  const totalRegistrants = registrantCounts.reduce((sum, r) => sum + r.count, 0)

  const shiftTypes = ['morning', 'evening', 'counting', 'double'] as const
  const assignmentCounts = await Promise.all(
    shiftTypes.map(async (shift) => {
      const result = await payload.count({
        collection: 'assignments',
        where: { shift: { equals: shift }, status: { equals: 'active' } },
      })
      return { shift, count: result.totalDocs }
    }),
  )

  const totalTargetStations = await payload.count({
    collection: 'polling-stations',
    where: { isTarget: { equals: true } },
  })

  const stationsWithObservers = await payload.find({
    collection: 'assignments',
    where: { status: { equals: 'active' } },
    limit: 0,
  })

  const uniqueStations = new Set(
    stationsWithObservers.docs.map((a) =>
      typeof a.pollingStation === 'string' ? a.pollingStation : a.pollingStation.id,
    ),
  )
  const coveragePercent =
    totalTargetStations.totalDocs > 0
      ? Math.round((uniqueStations.size / totalTargetStations.totalDocs) * 100)
      : 0

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Registrants ({totalRegistrants})</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {registrantCounts.map(({ status, count }) => (
            <Card key={status}>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground capitalize">
                  {status.replace('_', ' ')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{count}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Active Assignments</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {assignmentCounts.map(({ shift, count }) => (
            <Card key={shift}>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground capitalize">
                  {shift}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{count}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">City Coverage</h2>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <p className="text-4xl font-bold">{coveragePercent}%</p>
              <div className="text-sm text-muted-foreground">
                <p>{uniqueStations.size} stations with observers</p>
                <p>{totalTargetStations.totalDocs} target stations total</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
