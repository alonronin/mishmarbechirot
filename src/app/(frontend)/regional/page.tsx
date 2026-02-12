import { getPayload } from 'payload'
import config from '@/payload.config'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/(frontend)/login/actions'
import type { Metadata } from 'next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Where } from 'payload'

export const metadata: Metadata = { title: 'אזורי' }

export default async function RegionalDashboard() {
  const user = await getCurrentUser()
  if (!user || !['admin', 'regional_observer'].includes(user.role)) {
    redirect('/login')
  }

  const committeeId =
    typeof user.assignedRegionalCommittee === 'string'
      ? user.assignedRegionalCommittee
      : user.assignedRegionalCommittee?.id

  if (!committeeId && user.role !== 'admin') {
    return (
      <div className="p-6">
        <p className="text-sm text-muted-foreground">No regional committee assigned.</p>
      </div>
    )
  }

  const payload = await getPayload({ config: await config })

  // Get cities in this region
  const citiesWhere: Where | undefined = committeeId
    ? { regionalCommittee: { equals: committeeId } }
    : undefined

  const cities = await payload.find({
    collection: 'cities',
    where: citiesWhere,
    limit: 500,
  })

  const cityIds = cities.docs.map((c) => c.id)

  // Get stations in region first
  const stationsWhere: Where | undefined =
    cityIds.length > 0 ? { city: { in: cityIds } } : undefined

  const regionStations = await payload.find({
    collection: 'polling-stations',
    where: stationsWhere,
    limit: 10000,
  })
  const stationIds = regionStations.docs.map((s) => s.id)

  // Build where clauses for reports and assignments
  const reportsWhere: Where = { forwardedToRegional: { equals: true } }
  if (stationIds.length > 0) {
    reportsWhere.pollingStation = { in: stationIds }
  }

  const assignmentsWhere: Where = { status: { equals: 'active' } }
  if (cityIds.length > 0) {
    assignmentsWhere.city = { in: cityIds }
  }

  // Get stats in parallel
  const [forwardedReports, stations, assignments] = await Promise.all([
    payload.find({
      collection: 'reports',
      where: reportsWhere,
      limit: 0,
    }),
    payload.find({
      collection: 'polling-stations',
      where: stationsWhere,
      limit: 0,
    }),
    payload.find({
      collection: 'assignments',
      where: assignmentsWhere,
      limit: 0,
    }),
  ])

  const totalStations = stations.totalDocs
  const activeObservers = assignments.totalDocs
  const coverage = totalStations > 0 ? Math.round((activeObservers / totalStations) * 100) : 0

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Regional Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Forwarded Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{forwardedReports.totalDocs}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Cities in Region</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{cities.totalDocs}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Station Coverage</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{coverage}%</p>
            <p className="text-xs text-muted-foreground">
              {activeObservers} / {totalStations} stations
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Active Observers</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{activeObservers}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
