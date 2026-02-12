import { getPayload } from 'payload'
import config from '@/payload.config'
import { getCurrentUser } from '@/app/(frontend)/login/actions'
import Link from 'next/link'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Where } from 'payload'
import type { PollingStation, City, Protocol } from '@/payload-types'

export const metadata: Metadata = { title: 'תור ביקורת פרוטוקולים' }

const statusVariant: Record<
  Protocol['status'],
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  pending: 'outline',
  in_review: 'secondary',
  reviewed: 'default',
  has_discrepancy: 'destructive',
}

export default async function ProtocolsPage(props: { searchParams: Promise<{ status?: string }> }) {
  const searchParams = await props.searchParams
  const statusFilter = searchParams.status || ''
  const user = await getCurrentUser()
  if (!user) return null

  const payload = await getPayload({ config: await config })

  const where: Where = { assignedReviewer: { equals: user.id } }
  if (statusFilter) {
    where.status = { equals: statusFilter }
  }

  const protocols = await payload.find({
    collection: 'protocols',
    where,
    depth: 2,
    sort: '-createdAt',
    limit: 50,
  })

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Review Queue</h1>

      <form className="flex gap-3">
        <Select name="status" defaultValue={statusFilter || 'all'}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="in_review">In Review</SelectItem>
            <SelectItem value="reviewed">Reviewed</SelectItem>
            <SelectItem value="has_discrepancy">Has Discrepancy</SelectItem>
          </SelectContent>
        </Select>
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary/90"
        >
          Filter
        </button>
      </form>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Station</TableHead>
            <TableHead>City</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Scan Issue</TableHead>
            <TableHead>Action</TableHead>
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
                <Badge variant={statusVariant[p.status]}>{p.status.replace('_', ' ')}</Badge>
              </TableCell>
              <TableCell>{p.scanIssue ? 'Yes' : 'No'}</TableCell>
              <TableCell>
                <Link href={`/protocols/${p.id}`} className="text-sm font-medium hover:underline">
                  Review
                </Link>
              </TableCell>
            </TableRow>
          ))}
          {protocols.docs.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                No protocols in queue
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
