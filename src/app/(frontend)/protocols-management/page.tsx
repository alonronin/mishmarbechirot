import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Metadata } from 'next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { PollingStation, City, User, Protocol } from '@/payload-types'

export const metadata: Metadata = { title: 'ניהול פרוטוקולים' }

const statusVariant: Record<
  Protocol['status'],
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  pending: 'outline',
  in_review: 'secondary',
  reviewed: 'default',
  has_discrepancy: 'destructive',
}

export default async function ProtocolsManagementPage() {
  const payload = await getPayload({ config: await config })

  const statuses = ['pending', 'in_review', 'reviewed', 'has_discrepancy'] as const
  const counts = await Promise.all(
    statuses.map(async (status) => {
      const result = await payload.count({
        collection: 'protocols',
        where: { status: { equals: status } },
      })
      return { status, count: result.totalDocs }
    }),
  )
  const total = counts.reduce((sum, c) => sum + c.count, 0)
  const reviewed = counts.find((c) => c.status === 'reviewed')?.count ?? 0
  const progressPercent = total > 0 ? Math.round((reviewed / total) * 100) : 0

  const protocols = await payload.find({
    collection: 'protocols',
    depth: 2,
    sort: '-createdAt',
    limit: 50,
  })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Protocol Status Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {counts.map(({ status, count }) => (
          <Card key={status}>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground capitalize">
                {status.replace('_', ' ')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{count}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Review Progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Progress value={progressPercent} />
          <p className="text-sm text-muted-foreground">
            {reviewed} of {total} protocols reviewed ({progressPercent}%)
          </p>
        </CardContent>
      </Card>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Station</TableHead>
            <TableHead>City</TableHead>
            <TableHead>Reviewer</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {protocols.docs.map((p) => (
            <TableRow key={p.id}>
              <TableCell>
                {typeof p.pollingStation !== 'string'
                  ? (p.pollingStation as PollingStation).stationNumber
                  : p.pollingStation}
              </TableCell>
              <TableCell>{typeof p.city !== 'string' ? (p.city as City).name : p.city}</TableCell>
              <TableCell>
                {p.assignedReviewer && typeof p.assignedReviewer !== 'string'
                  ? `${(p.assignedReviewer as User).firstName ?? ''} ${(p.assignedReviewer as User).lastName ?? ''}`.trim() ||
                    (p.assignedReviewer as User).email
                  : 'Unassigned'}
              </TableCell>
              <TableCell>
                <Badge variant={statusVariant[p.status]}>{p.status.replace('_', ' ')}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
