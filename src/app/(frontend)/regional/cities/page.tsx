import { getPayload } from 'payload'
import config from '@/payload.config'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/(frontend)/login/actions'
import type { Metadata } from 'next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import type { City } from '@/payload-types'

export const metadata: Metadata = { title: 'ערים באזור' }

export default async function RegionalCitiesPage() {
  const user = await getCurrentUser()
  if (!user || !['admin', 'regional_observer'].includes(user.role)) {
    redirect('/login')
  }

  const committeeId =
    typeof user.assignedRegionalCommittee === 'string'
      ? user.assignedRegionalCommittee
      : user.assignedRegionalCommittee?.id

  const payload = await getPayload({ config: await config })

  const cities = committeeId
    ? await payload.find({
        collection: 'cities',
        where: { regionalCommittee: { equals: committeeId } },
        limit: 500,
      })
    : await payload.find({ collection: 'cities', limit: 500 })

  // Get stats per city
  const cityStats = await Promise.all(
    cities.docs.map(async (city: City) => {
      const [stations, assignments] = await Promise.all([
        payload.find({
          collection: 'polling-stations',
          where: { city: { equals: city.id } },
          limit: 0,
        }),
        payload.find({
          collection: 'assignments',
          where: { city: { equals: city.id }, status: { equals: 'active' } },
          limit: 0,
        }),
      ])
      const coverage =
        stations.totalDocs > 0 ? Math.round((assignments.totalDocs / stations.totalDocs) * 100) : 0
      return {
        city,
        stationCount: stations.totalDocs,
        observerCount: assignments.totalDocs,
        coverage,
      }
    }),
  )

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Cities in Region</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cityStats.map(({ city, stationCount, observerCount, coverage }) => (
          <Card key={city.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                {city.name}
                {city.importance && (
                  <Badge
                    variant={
                      city.importance === 'critical'
                        ? 'destructive'
                        : city.importance === 'high'
                          ? 'default'
                          : 'outline'
                    }
                  >
                    {city.importance}
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Stations</span>
                <span>{stationCount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Observers</span>
                <span>{observerCount}</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Coverage</span>
                  <span>{coverage}%</span>
                </div>
                <Progress value={coverage} />
              </div>
            </CardContent>
          </Card>
        ))}
        {cityStats.length === 0 && (
          <p className="text-sm text-muted-foreground col-span-full text-center py-8">
            No cities in this region
          </p>
        )}
      </div>
    </div>
  )
}
