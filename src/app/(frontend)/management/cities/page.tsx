import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Metadata } from 'next'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { RegionalCommittee } from '@/payload-types'

export const metadata: Metadata = { title: 'ערים' }

export default async function CitiesPage() {
  const payload = await getPayload({ config: await config })

  const cities = await payload.find({
    collection: 'cities',
    limit: 500,
    depth: 1,
    sort: 'name',
  })

  const cityStats = await Promise.all(
    cities.docs.map(async (city) => {
      const totalStations = await payload.count({
        collection: 'polling-stations',
        where: { city: { equals: city.id } },
      })
      const activeAssignments = await payload.count({
        collection: 'assignments',
        where: { city: { equals: city.id }, status: { equals: 'active' } },
      })
      const coveragePercent =
        totalStations.totalDocs > 0
          ? Math.round((activeAssignments.totalDocs / totalStations.totalDocs) * 100)
          : 0
      return {
        city,
        totalStations: totalStations.totalDocs,
        assignedObservers: activeAssignments.totalDocs,
        coveragePercent,
      }
    }),
  )

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Cities</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Regional Committee</TableHead>
            <TableHead>Importance</TableHead>
            <TableHead>Total Stations</TableHead>
            <TableHead>Assigned Observers</TableHead>
            <TableHead>Coverage</TableHead>
            <TableHead>Blocked</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cityStats.map(({ city, totalStations, assignedObservers, coveragePercent }) => (
            <TableRow key={city.id}>
              <TableCell className="font-medium">{city.name}</TableCell>
              <TableCell>
                {typeof city.regionalCommittee !== 'string'
                  ? (city.regionalCommittee as RegionalCommittee).name
                  : city.regionalCommittee}
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="capitalize">
                  {city.importance || 'N/A'}
                </Badge>
              </TableCell>
              <TableCell>{totalStations}</TableCell>
              <TableCell>{assignedObservers}</TableCell>
              <TableCell>{coveragePercent}%</TableCell>
              <TableCell>
                {city.isBlocked ? (
                  <Badge variant="destructive">Blocked</Badge>
                ) : (
                  <Badge variant="secondary">Active</Badge>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
