import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Metadata } from 'next'
import { Input } from '@/components/ui/input'
import { BlockedCitiesList } from './blocked-cities-list'

export const metadata: Metadata = { title: 'ערים חסומות' }

export default async function BlockedCitiesPage(props: {
  searchParams: Promise<{ search?: string }>
}) {
  const searchParams = await props.searchParams
  const search = searchParams.search || ''

  const payload = await getPayload({ config: await config })
  const result = await payload.find({
    collection: 'cities',
    limit: 500,
    sort: 'name',
    where: search ? { name: { like: search } } : {},
  })

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Blocked Cities</h1>
      <form className="flex gap-3">
        <Input
          name="search"
          placeholder="Search cities..."
          defaultValue={search}
          className="max-w-sm"
        />
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary/90"
        >
          Search
        </button>
      </form>
      <BlockedCitiesList cities={result.docs} />
    </div>
  )
}
