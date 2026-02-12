import { getPayload } from 'payload'
import config from '@/payload.config'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { StatusSelector, TagManager, ReplyForm, ForwardButton } from './report-actions'
import type {
  PollingStation,
  City,
  Registrant,
  Assignment,
  Media,
  HqMessage,
} from '@/payload-types'

export const metadata: Metadata = { title: 'פרטי דוח' }

export default async function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await getPayload({ config: await config })

  let report
  try {
    report = await payload.findByID({
      collection: 'reports',
      id,
      depth: 2,
    })
  } catch {
    notFound()
  }

  const station = report.pollingStation as PollingStation
  const city = station.city as City
  const registrant = report.registrant as Registrant
  const assignment = report.assignment as Assignment | null

  const messages = await payload.find({
    collection: 'hq-messages',
    where: { registrant: { equals: registrant.id } },
    sort: '-createdAt',
    limit: 50,
    depth: 1,
  })

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/hq/reports">Back to Reports</Link>
        </Button>
        <h1 className="text-2xl font-bold">Report Detail</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Observer Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Observer</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p>
              <span className="text-muted-foreground">Name:</span> {registrant.firstName}{' '}
              {registrant.lastName}
            </p>
            <p>
              <span className="text-muted-foreground">Phone:</span> {registrant.phone}
            </p>
            <p>
              <span className="text-muted-foreground">ID:</span> {registrant.idNumber}
            </p>
            {assignment && (
              <p>
                <span className="text-muted-foreground">Shift:</span> {assignment.shift}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Station Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Polling Station</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p>
              <span className="text-muted-foreground">Station:</span> #{station.stationNumber}
            </p>
            <p>
              <span className="text-muted-foreground">City:</span> {city.name}
            </p>
            <p>
              <span className="text-muted-foreground">Address:</span> {station.address || 'N/A'}
            </p>
            <p>
              <span className="text-muted-foreground">Voters:</span> {station.voterCount ?? 'N/A'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Report Content */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            Report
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
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-4 text-sm">
            <span>
              <span className="text-muted-foreground">Type:</span> {report.type}
            </span>
            <span>
              <span className="text-muted-foreground">Created:</span>{' '}
              {new Date(report.createdAt).toLocaleString('he-IL')}
            </span>
          </div>
          {report.title && <p className="font-medium">{report.title}</p>}
          {report.description && (
            <p className="text-sm whitespace-pre-wrap">{report.description}</p>
          )}
          {report.inspectionData && (
            <div>
              <p className="text-xs text-muted-foreground mb-1">Inspection Data</p>
              <pre className="text-xs bg-muted p-2 rounded overflow-auto max-h-40">
                {JSON.stringify(report.inspectionData, null, 2)}
              </pre>
            </div>
          )}
          {report.resultsData && (
            <div>
              <p className="text-xs text-muted-foreground mb-1">Results Data</p>
              <pre className="text-xs bg-muted p-2 rounded overflow-auto max-h-40">
                {JSON.stringify(report.resultsData, null, 2)}
              </pre>
            </div>
          )}
          {report.photos && report.photos.length > 0 && (
            <div>
              <p className="text-xs text-muted-foreground mb-1">Photos</p>
              <div className="flex gap-2 flex-wrap">
                {report.photos.map((p) => {
                  const photo = p.photo as Media
                  return (
                    <a
                      key={p.id}
                      href={photo.url || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-24 h-24 rounded border overflow-hidden bg-muted"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.thumbnailURL || photo.url || ''}
                        alt={photo.alt}
                        className="w-full h-full object-cover"
                      />
                    </a>
                  )
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Status:</span>
            <StatusSelector reportId={report.id} currentStatus={report.status} />
          </div>
          <Separator />
          <div className="space-y-1">
            <span className="text-sm text-muted-foreground">Tags:</span>
            <TagManager reportId={report.id} currentTags={report.tags} />
          </div>
          <Separator />
          <ForwardButton
            reportId={report.id}
            alreadyForwarded={report.forwardedToRegional || false}
          />
        </CardContent>
      </Card>

      {/* Reply / Messages */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Messages</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ReplyForm reportId={report.id} />
          <Separator />
          <div className="space-y-2">
            {messages.docs.map((msg: HqMessage) => (
              <div
                key={msg.id}
                className={`p-2 rounded text-sm ${
                  msg.direction === 'to_observer' ? 'bg-blue-50 dark:bg-blue-950' : 'bg-muted'
                }`}
              >
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                  <Badge variant="outline" className="text-[10px]">
                    {msg.direction === 'to_observer' ? 'HQ' : 'Observer'}
                  </Badge>
                  {new Date(msg.createdAt).toLocaleString('he-IL')}
                </div>
                <p>{msg.content}</p>
              </div>
            ))}
            {messages.docs.length === 0 && (
              <p className="text-xs text-muted-foreground">No messages yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
