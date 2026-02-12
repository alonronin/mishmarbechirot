import { getPayload } from 'payload'
import config from '@/payload.config'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { ExternalLink } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { RegistrantDetailForm } from './registrant-detail-form'
import type { Assignment, PollingStation, City, Party } from '@/payload-types'

export const metadata: Metadata = { title: 'פרטי נרשם' }

export default async function RegistrantDetailPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params
  const payload = await getPayload({ config: await config })

  let registrant
  try {
    registrant = await payload.findByID({ collection: 'registrants', id, depth: 1 })
  } catch {
    notFound()
  }

  const assignments = await payload.find({
    collection: 'assignments',
    where: { registrant: { equals: id } },
    depth: 2,
    sort: '-createdAt',
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/management/registrants"
          className="text-sm text-muted-foreground hover:underline"
        >
          Registrants
        </Link>
        <span className="text-muted-foreground">/</span>
        <h1 className="text-2xl font-bold">
          {registrant.firstName} {registrant.lastName}
        </h1>
        <Badge variant="outline">{registrant.idNumber}</Badge>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/m/${registrant.personalToken}`} target="_blank">
            <ExternalLink className="size-4" />
            ממשק משקיף
          </Link>
        </Button>
      </div>

      <RegistrantDetailForm registrant={registrant} />

      <Card>
        <CardHeader>
          <CardTitle>Assignment History</CardTitle>
        </CardHeader>
        <CardContent>
          {assignments.docs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No assignments</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Station</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Shift</TableHead>
                  <TableHead>Party</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignments.docs.map((a: Assignment) => (
                  <TableRow key={a.id}>
                    <TableCell>
                      {typeof a.pollingStation !== 'string'
                        ? (a.pollingStation as PollingStation).stationNumber
                        : a.pollingStation}
                    </TableCell>
                    <TableCell>
                      {typeof a.city !== 'string' ? (a.city as City).name : a.city}
                    </TableCell>
                    <TableCell className="capitalize">{a.shift}</TableCell>
                    <TableCell>
                      {typeof a.party !== 'string' ? (a.party as Party).letter : a.party}
                    </TableCell>
                    <TableCell>
                      <Badge variant={a.status === 'active' ? 'default' : 'secondary'}>
                        {a.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(a.createdAt).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
