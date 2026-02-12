import { getPayload } from 'payload'
import config from '@/payload.config'
import Link from 'next/link'
import type { Metadata } from 'next'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { Report, PollingStation, City, Registrant } from '@/payload-types'
import type { Where } from 'payload'

export const metadata: Metadata = { title: 'דוחות' }

function urgencyVariant(urgency: Report['urgency']) {
  if (urgency === 'red') return 'destructive' as const
  if (urgency === 'yellow') return 'secondary' as const
  return 'outline' as const
}

export default async function HQReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>
}) {
  const params = await searchParams
  const page = Number(params.page) || 1
  const status = params.status
  const urgency = params.urgency
  const type = params.type
  const search = params.search

  const payload = await getPayload({ config: await config })

  const where: Where = {}
  if (status) where.status = { equals: status }
  if (urgency) where.urgency = { equals: urgency }
  if (type) where.type = { equals: type }

  if (search) {
    const stations = await payload.find({
      collection: 'polling-stations',
      where: { stationNumber: { contains: search } },
      limit: 50,
    })
    if (stations.docs.length > 0) {
      where.pollingStation = { in: stations.docs.map((s) => s.id) }
    } else {
      where.pollingStation = { equals: 'none' }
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

  function filterUrl(key: string, value: string) {
    const p = new URLSearchParams()
    if (status) p.set('status', status)
    if (urgency) p.set('urgency', urgency)
    if (type) p.set('type', type)
    if (search) p.set('search', search)
    p.set(key, value)
    return `/hq/reports?${p.toString()}`
  }

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">All Reports</h1>

      <form className="flex gap-2 flex-wrap" action="/hq/reports" method="GET">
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
        <select
          name="urgency"
          defaultValue={urgency}
          className="border rounded px-2 py-1 text-sm bg-background"
        >
          <option value="">All Urgency</option>
          <option value="red">Red</option>
          <option value="yellow">Yellow</option>
          <option value="blue">Blue</option>
        </select>
        <select
          name="type"
          defaultValue={type}
          className="border rounded px-2 py-1 text-sm bg-background"
        >
          <option value="">All Types</option>
          <option value="arrival">Arrival</option>
          <option value="committee_check">Committee Check</option>
          <option value="inspection">Inspection</option>
          <option value="report_to_hq">Report to HQ</option>
          <option value="ballot_open">Ballot Open</option>
          <option value="ballot_close">Ballot Close</option>
          <option value="result_photo">Result Photo</option>
          <option value="results_entry">Results Entry</option>
          <option value="shift_end">Shift End</option>
        </select>
        <Button type="submit" size="sm">
          Filter
        </Button>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/hq/reports">Clear</Link>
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
                    <Badge variant={urgencyVariant(report.urgency)}>{report.urgency}</Badge>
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
          <p className="text-sm text-muted-foreground text-center py-8">No reports found</p>
        )}
      </div>

      {reports.totalPages > 1 && (
        <div className="flex gap-2 justify-center">
          {page > 1 && (
            <Button variant="outline" size="sm" asChild>
              <Link href={filterUrl('page', String(page - 1))}>Previous</Link>
            </Button>
          )}
          <span className="text-sm py-1">
            Page {page} of {reports.totalPages}
          </span>
          {page < reports.totalPages && (
            <Button variant="outline" size="sm" asChild>
              <Link href={filterUrl('page', String(page + 1))}>Next</Link>
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
