import { getPayload } from 'payload'
import config from '@/payload.config'
import Link from 'next/link'
import type { Metadata } from 'next'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { Report, PollingStation, City, Registrant } from '@/payload-types'

export const metadata: Metadata = { title: 'ביקורות' }

export default async function InspectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>
}) {
  const params = await searchParams
  const page = Number(params.page) || 1

  const payload = await getPayload({ config: await config })

  const reports = await payload.find({
    collection: 'reports',
    where: { type: { equals: 'inspection' } },
    sort: '-createdAt',
    page,
    limit: 25,
    depth: 2,
  })

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Inspection Reports</h1>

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
                  <Badge variant="outline">{report.status}</Badge>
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
          <p className="text-sm text-muted-foreground text-center py-8">
            No inspection reports yet
          </p>
        )}
      </div>

      {reports.totalPages > 1 && (
        <div className="flex gap-2 justify-center">
          {page > 1 && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/hq/inspections?page=${page - 1}`}>Previous</Link>
            </Button>
          )}
          <span className="text-sm py-1">
            Page {page} of {reports.totalPages}
          </span>
          {page < reports.totalPages && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/hq/inspections?page=${page + 1}`}>Next</Link>
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
