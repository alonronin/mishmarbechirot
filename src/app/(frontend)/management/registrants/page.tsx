import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Metadata } from 'next'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RegistrantTable } from './registrant-table'
import type { Where } from 'payload'

export const metadata: Metadata = { title: 'נרשמים' }

export default async function RegistrantsPage(props: {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>
}) {
  const searchParams = await props.searchParams
  const search = searchParams.search || ''
  const statusFilter = searchParams.status || ''
  const page = parseInt(searchParams.page || '1', 10)

  const payload = await getPayload({ config: await config })

  const where: Where = {}
  if (statusFilter) {
    where.status = { equals: statusFilter }
  }
  if (search) {
    where.or = [
      { firstName: { like: search } },
      { lastName: { like: search } },
      { phone: { like: search } },
      { idNumber: { like: search } },
    ]
  }

  const result = await payload.find({
    collection: 'registrants',
    where,
    page,
    limit: 25,
    sort: '-createdAt',
    depth: 1,
  })

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Registrants</h1>

      <form className="flex gap-3">
        <Input
          name="search"
          placeholder="Search by name, phone, or ID..."
          defaultValue={search}
          className="max-w-sm"
        />
        <Select name="status" defaultValue={statusFilter || 'all'}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending_sms">Pending SMS</SelectItem>
            <SelectItem value="verified">Verified</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="frozen">Frozen</SelectItem>
            <SelectItem value="cannot">Cannot</SelectItem>
            <SelectItem value="review">Review</SelectItem>
          </SelectContent>
        </Select>
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary/90"
        >
          Filter
        </button>
      </form>

      <RegistrantTable registrants={result.docs} />

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Page {result.page} of {result.totalPages} ({result.totalDocs} total)
        </p>
        <div className="flex gap-2">
          {result.hasPrevPage && (
            <a
              href={`/management/registrants?page=${(result.page ?? 1) - 1}&search=${search}&status=${statusFilter}`}
              className="rounded-md border px-3 py-1 text-sm hover:bg-accent"
            >
              Previous
            </a>
          )}
          {result.hasNextPage && (
            <a
              href={`/management/registrants?page=${(result.page ?? 1) + 1}&search=${search}&status=${statusFilter}`}
              className="rounded-md border px-3 py-1 text-sm hover:bg-accent"
            >
              Next
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
