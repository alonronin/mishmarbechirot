import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Metadata } from 'next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { PollingStation, City, Assignment, Registrant, Report } from '@/payload-types'
import type { Where } from 'payload'

export const metadata: Metadata = { title: 'חיפוש קלפיות' }

export default async function StationsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>
}) {
  const params = await searchParams
  const search = params.search

  const payload = await getPayload({ config: await config })

  let stations: { docs: PollingStation[]; totalDocs: number } = { docs: [], totalDocs: 0 }

  if (search) {
    const stationWhere: Where = {
      stationNumber: { contains: search },
    }

    // Also try searching by city name
    const cities = await payload.find({
      collection: 'cities',
      where: { name: { contains: search } },
      limit: 50,
    })

    if (cities.docs.length > 0) {
      stations = await payload.find({
        collection: 'polling-stations',
        where: {
          or: [stationWhere, { city: { in: cities.docs.map((c) => c.id) } }],
        },
        limit: 25,
        depth: 1,
      })
    } else {
      stations = await payload.find({
        collection: 'polling-stations',
        where: stationWhere,
        limit: 25,
        depth: 1,
      })
    }
  }

  // Get assignments and reports for found stations
  const stationIds = stations.docs.map((s) => s.id)
  let assignmentsByStation: Record<string, Assignment[]> = {}
  let reportsByStation: Record<string, Report[]> = {}

  if (stationIds.length > 0) {
    const [assignments, reports] = await Promise.all([
      payload.find({
        collection: 'assignments',
        where: { pollingStation: { in: stationIds }, status: { equals: 'active' } },
        limit: 200,
        depth: 1,
      }),
      payload.find({
        collection: 'reports',
        where: { pollingStation: { in: stationIds } },
        sort: '-createdAt',
        limit: 100,
        depth: 0,
      }),
    ])

    for (const a of assignments.docs) {
      const sid = typeof a.pollingStation === 'string' ? a.pollingStation : a.pollingStation.id
      if (!assignmentsByStation[sid]) assignmentsByStation[sid] = []
      assignmentsByStation[sid].push(a)
    }
    for (const r of reports.docs) {
      const sid = typeof r.pollingStation === 'string' ? r.pollingStation : r.pollingStation.id
      if (!reportsByStation[sid]) reportsByStation[sid] = []
      reportsByStation[sid].push(r)
    }
  }

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Station Search</h1>

      <form className="flex gap-2" action="/hq/stations" method="GET">
        <Input
          name="search"
          placeholder="Search by station # or city name..."
          defaultValue={search}
          className="w-72"
        />
        <Button type="submit" size="sm">
          Search
        </Button>
      </form>

      {!search && (
        <p className="text-sm text-muted-foreground py-8 text-center">
          Enter a station number or city name to search
        </p>
      )}

      <div className="space-y-3">
        {stations.docs.map((station) => {
          const city = station.city as City
          const stationAssignments = assignmentsByStation[station.id] || []
          const stationReports = reportsByStation[station.id] || []

          return (
            <Card key={station.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  #{station.stationNumber}
                  <span className="text-sm font-normal text-muted-foreground">{city.name}</span>
                  {station.isTarget && <Badge variant="default">Target</Badge>}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>
                  <span className="text-muted-foreground">Address:</span> {station.address || 'N/A'}
                </p>
                <p>
                  <span className="text-muted-foreground">Voters:</span>{' '}
                  {station.voterCount ?? 'N/A'}
                </p>
                <p>
                  <span className="text-muted-foreground">Active Observers:</span>{' '}
                  {stationAssignments.length}
                  {stationAssignments.map((a) => {
                    const reg = a.registrant as Registrant
                    return (
                      <Badge key={a.id} variant="outline" className="ml-1">
                        {reg.firstName} {reg.lastName} ({a.shift})
                      </Badge>
                    )
                  })}
                </p>
                <p>
                  <span className="text-muted-foreground">Recent Reports:</span>{' '}
                  {stationReports.length}
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
