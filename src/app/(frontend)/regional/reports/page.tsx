import { getPayload } from 'payload'
import config from '@/payload.config'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/(frontend)/login/actions'
import Link from 'next/link'
import type { Metadata } from 'next'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Report, PollingStation, City, Registrant } from '@/payload-types'
import type { Where } from 'payload'

export const metadata: Metadata = { title: 'דוחות אזוריים' }

export default async function RegionalReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>
}) {
  const params = await searchParams
  const page = Number(params.page) || 1
  const status = params.status
  const search = params.search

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

  // Get stations in these cities
  const stations = await payload.find({
    collection: 'polling-stations',
    where: cityIds.length > 0 ? { city: { in: cityIds } } : {},
    limit: 10000,
  })
  const stationIds = stations.docs.map((s) => s.id)

  const where: Where = {
    forwardedToRegional: { equals: true },
    ...(stationIds.length > 0 ? { pollingStation: { in: stationIds } } : {}),
  }

  if (status) where.status = { equals: status }

  if (search) {
    const matchingStations = stations.docs.filter((s) => s.stationNumber.includes(search))
    if (matchingStations.length > 0) {
      where.pollingStation = { in: matchingStations.map((s) => s.id) }
    }
  }

  const reports = await payload.find({
    collection: 'reports',
    where,
    sort: '-createdAt',
    page,
    limit: 25,
    depth: 2,
  })

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Forwarded Reports</h1>

      <form className="flex gap-2 flex-wrap" action="/regional/reports" method="GET">
        <Input
          name="search"
          placeholder="Search station #..."
          defaultValue={search}
          className="w-48"
        />
        <select
          name="status"
          defaultValue={status}
          className="border rounded px-2 py-1 text-sm bg-background"
        >
          <option value="">All Status</option>
          <option value="new">New</option>
          <option value="in_progress">In Progress</option>
          <option value="handled">Handled</option>
        </select>
        <Button type="submit" size="sm">
          Filter
        </Button>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/regional/reports">Clear</Link>
        </Button>
      </form>

      <div className="space-y-2">
        {reports.docs.map((report) => {
          const station = report.pollingStation as PollingStation
          const city = station.city as City
          const registrant = report.registrant as Registrant

          return (
            <Link key={report.id} href={`/hq/reports/${report.id}`}>
              <Card className="hover:bg-muted/50 transition-colors">
                <CardContent className="p-3 flex items-center gap-4">
                  <span className="font-mono text-sm font-medium w-16">
                    #{station.stationNumber}
                  </span>
                  <span className="text-sm w-28 truncate">{city.name}</span>
                  <span className="text-sm w-28">{report.type}</span>
                  {report.urgency && (
                    <Badge
                      variant={
                        report.urgency === 'red'
                          ? 'destructive'
                          : report.urgency === 'yellow'
                            ? 'secondary'
                            : 'outline'
                      }
                    >
                      {report.urgency}
                    </Badge>
                  )}
                  <Badge variant="outline">{report.status}</Badge>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {registrant.firstName} {registrant.lastName}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(report.createdAt).toLocaleString('he-IL')}
                  </span>
                </CardContent>
              </Card>
            </Link>
          )
        })}
        {reports.docs.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">No forwarded reports</p>
        )}
      </div>

      {reports.totalPages > 1 && (
        <div className="flex gap-2 justify-center">
          {page > 1 && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/regional/reports?page=${page - 1}`}>Previous</Link>
            </Button>
          )}
          <span className="text-sm py-1">
            Page {page} of {reports.totalPages}
          </span>
          {page < reports.totalPages && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/regional/reports?page=${page + 1}`}>Next</Link>
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
