import { getPayload } from 'payload'
import config from '@/payload.config'
import Link from 'next/link'
import type { Metadata } from 'next'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Report, PollingStation, City } from '@/payload-types'

export const metadata: Metadata = { title: 'חדר מלחמה' }

function urgencyColor(urgency: Report['urgency']) {
  if (urgency === 'red') return 'destructive' as const
  if (urgency === 'yellow') return 'secondary' as const
  return 'outline' as const
}

function ReportCard({ report }: { report: Report }) {
  const station = report.pollingStation as PollingStation
  const city = station.city as City

  return (
    <Link href={`/hq/reports/${report.id}`}>
      <Card className="hover:bg-muted/50 transition-colors">
        <CardContent className="p-3 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-mono text-sm font-medium">#{station.stationNumber}</span>
            {report.urgency && (
              <Badge variant={urgencyColor(report.urgency)}>{report.urgency}</Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">{city.name}</p>
          <p className="text-sm">{report.title || report.type}</p>
          <p className="text-xs text-muted-foreground">
            {new Date(report.createdAt).toLocaleTimeString('he-IL')}
          </p>
        </CardContent>
      </Card>
    </Link>
  )
}

export default async function HQDashboard() {
  const payload = await getPayload({ config: await config })

  const [alertReports, newReports, inProgressReports] = await Promise.all([
    payload.find({
      collection: 'reports',
      where: { urgency: { in: ['red', 'yellow'] } },
      sort: '-createdAt',
      limit: 20,
      depth: 2,
    }),
    payload.find({
      collection: 'reports',
      where: { status: { equals: 'new' } },
      sort: '-createdAt',
      limit: 20,
      depth: 2,
    }),
    payload.find({
      collection: 'reports',
      where: { status: { equals: 'in_progress' } },
      sort: '-createdAt',
      limit: 20,
      depth: 2,
    }),
  ])

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-destructive">Alerts ({alertReports.totalDocs})</CardTitle>
            </CardHeader>
          </Card>
          {alertReports.docs.map((report) => (
            <ReportCard key={report.id} report={report} />
          ))}
          {alertReports.docs.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No alerts</p>
          )}
        </div>

        <div className="space-y-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>New Reports ({newReports.totalDocs})</CardTitle>
            </CardHeader>
          </Card>
          {newReports.docs.map((report) => (
            <ReportCard key={report.id} report={report} />
          ))}
          {newReports.docs.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No new reports</p>
          )}
        </div>

        <div className="space-y-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-blue-600">
                In Progress ({inProgressReports.totalDocs})
              </CardTitle>
            </CardHeader>
          </Card>
          {inProgressReports.docs.map((report) => (
            <ReportCard key={report.id} report={report} />
          ))}
          {inProgressReports.docs.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">None in progress</p>
          )}
        </div>
      </div>
    </div>
  )
}
