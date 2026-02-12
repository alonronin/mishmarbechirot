import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Metadata } from 'next'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { City, Registrant } from '@/payload-types'

export const metadata: Metadata = { title: 'רשימת המתנה' }

export default async function WaitingListPage() {
  const payload = await getPayload({ config: await config })

  const approved = await payload.find({
    collection: 'registrants',
    where: { status: { equals: 'approved' } },
    limit: 500,
    depth: 1,
    sort: '-updatedAt',
  })

  const activeAssignments = await payload.find({
    collection: 'assignments',
    where: { status: { equals: 'active' } },
    limit: 0,
  })
  const assignedRegistrantIds = new Set(
    activeAssignments.docs.map((a) =>
      typeof a.registrant === 'string' ? a.registrant : a.registrant.id,
    ),
  )

  const waitingList = approved.docs.filter((r: Registrant) => !assignedRegistrantIds.has(r.id))

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Waiting List</h1>
      <p className="text-sm text-muted-foreground">
        Approved registrants without active assignments ({waitingList.length})
      </p>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>City</TableHead>
            <TableHead>Approved</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {waitingList.map((r: Registrant) => (
            <TableRow key={r.id}>
              <TableCell className="font-medium">
                {r.firstName} {r.lastName}
              </TableCell>
              <TableCell>{r.phone}</TableCell>
              <TableCell>
                {r.residenceCity && typeof r.residenceCity !== 'string'
                  ? (r.residenceCity as City).name
                  : '-'}
              </TableCell>
              <TableCell>{new Date(r.updatedAt).toLocaleDateString()}</TableCell>
            </TableRow>
          ))}
          {waitingList.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                No one waiting
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
