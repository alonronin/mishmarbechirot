import { getPayload } from 'payload'
import config from '@/payload.config'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/(frontend)/login/actions'
import type { Metadata } from 'next'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { PollingStation, City, Assignment, Registrant } from '@/payload-types'
import type { Where } from 'payload'

export const metadata: Metadata = { title: 'קלפיות באזור' }

export default async function RegionalStationsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>
}) {
  const params = await searchParams
  const page = Number(params.page) || 1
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

  const where: Where = cityIds.length > 0 ? { city: { in: cityIds } } : {}
  if (search) {
    where.stationNumber = { contains: search }
  }

  const stations = await payload.find({
    collection: 'polling-stations',
    where,
    page,
    limit: 25,
    depth: 1,
  })

  // Get assignments for these stations
  const stationIds = stations.docs.map((s) => s.id)
  const assignments =
    stationIds.length > 0
      ? await payload.find({
          collection: 'assignments',
          where: { pollingStation: { in: stationIds }, status: { equals: 'active' } },
          limit: 500,
          depth: 1,
        })
      : { docs: [] }

  const assignmentsByStation: Record<string, Assignment[]> = {}
  for (const a of assignments.docs) {
    const sid = typeof a.pollingStation === 'string' ? a.pollingStation : a.pollingStation.id
    if (!assignmentsByStation[sid]) assignmentsByStation[sid] = []
    assignmentsByStation[sid].push(a)
  }

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Stations in Region</h1>

      <form className="flex gap-2" action="/regional/stations" method="GET">
        <Input
          name="search"
          placeholder="Search station #..."
          defaultValue={search}
          className="w-48"
        />
        <Button type="submit" size="sm">
          Search
        </Button>
      </form>

      <div className="space-y-2">
        {stations.docs.map((station) => {
          const city = station.city as City
          const stationAssignments = assignmentsByStation[station.id] || []

          return (
            <Card key={station.id}>
              <CardContent className="p-3 flex items-center gap-4 flex-wrap">
                <span className="font-mono text-sm font-medium w-16">#{station.stationNumber}</span>
                <span className="text-sm w-28 truncate">{city.name}</span>
                <span className="text-xs text-muted-foreground">
                  {station.address || 'No address'}
                </span>
                <span className="text-xs text-muted-foreground">
                  Voters: {station.voterCount ?? 'N/A'}
                </span>
                <div className="ml-auto flex gap-1">
                  {stationAssignments.length > 0 ? (
                    stationAssignments.map((a) => {
                      const reg = a.registrant as Registrant
                      return (
                        <Badge key={a.id} variant="outline">
                          {reg.firstName} {reg.lastName} ({a.shift}){a.arrivedAt && ' - Arrived'}
                        </Badge>
                      )
                    })
                  ) : (
                    <Badge variant="secondary">No observers</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
        {stations.docs.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">No stations found</p>
        )}
      </div>

      {stations.totalPages > 1 && (
        <div className="flex gap-2 justify-center">
          {page > 1 && (
            <Button variant="outline" size="sm" asChild>
              <a href={`/regional/stations?page=${page - 1}${search ? `&search=${search}` : ''}`}>
                Previous
              </a>
            </Button>
          )}
          <span className="text-sm py-1">
            Page {page} of {stations.totalPages}
          </span>
          {page < stations.totalPages && (
            <Button variant="outline" size="sm" asChild>
              <a href={`/regional/stations?page=${page + 1}${search ? `&search=${search}` : ''}`}>
                Next
              </a>
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
