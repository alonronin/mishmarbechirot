import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Metadata } from 'next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { AssignForm } from './assign-form'
import type { User } from '@/payload-types'

export const metadata: Metadata = { title: 'ניהול בודקים' }

export default async function ReviewersPage() {
  const payload = await getPayload({ config: await config })

  const reviewerResult = await payload.find({
    collection: 'users',
    where: { role: { equals: 'protocol_reviewer' } },
    limit: 100,
  })
  const reviewers = reviewerResult.docs

  const reviewerCounts = await Promise.all(
    reviewers.map(async (reviewer: User) => {
      const count = await payload.count({
        collection: 'protocols',
        where: { assignedReviewer: { equals: reviewer.id } },
      })
      return { reviewer, count: count.totalDocs }
    }),
  )

  const unassigned = await payload.find({
    collection: 'protocols',
    where: {
      or: [{ assignedReviewer: { exists: false } }, { assignedReviewer: { equals: null } }],
    },
    depth: 2,
    limit: 100,
  })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Reviewer Management</h1>

      <Card>
        <CardHeader>
          <CardTitle>Reviewers</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Assigned Protocols</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reviewerCounts.map(({ reviewer, count }) => (
                <TableRow key={reviewer.id}>
                  <TableCell className="font-medium">
                    {reviewer.firstName ?? ''} {reviewer.lastName ?? ''}
                  </TableCell>
                  <TableCell>{reviewer.email}</TableCell>
                  <TableCell>{count}</TableCell>
                </TableRow>
              ))}
              {reviewerCounts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-muted-foreground">
                    No protocol reviewers found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AssignForm unassigned={unassigned.docs} reviewers={reviewers} />
    </div>
  )
}
