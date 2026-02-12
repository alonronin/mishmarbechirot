import { getPayload } from 'payload'
import config from '@/payload.config'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ReviewForm } from './review-form'
import type { PollingStation, City, Media } from '@/payload-types'

export const metadata: Metadata = { title: 'ביקורת פרוטוקול' }

export default async function ProtocolReviewPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params
  const payload = await getPayload({ config: await config })

  let protocol
  try {
    protocol = await payload.findByID({ collection: 'protocols', id, depth: 2 })
  } catch {
    notFound()
  }

  const station =
    typeof protocol.pollingStation !== 'string' ? (protocol.pollingStation as PollingStation) : null
  const city = typeof protocol.city !== 'string' ? (protocol.city as City) : null

  const images =
    protocol.scannedImages
      ?.map((item) => {
        const media = typeof item.image !== 'string' ? (item.image as Media) : null
        return media
      })
      .filter(Boolean) ?? []

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/protocols" className="text-sm text-muted-foreground hover:underline">
          Queue
        </Link>
        <span className="text-muted-foreground">/</span>
        <h1 className="text-2xl font-bold">Station {station?.stationNumber ?? id}</h1>
        {city && <Badge variant="outline">{city.name}</Badge>}
        <Badge>{protocol.status.replace('_', ' ')}</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Scanned Images</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {images.length === 0 ? (
              <p className="text-sm text-muted-foreground">No scanned images</p>
            ) : (
              images.map((media) => (
                <div key={media!.id} className="overflow-hidden rounded-md border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={media!.url ?? ''}
                    alt={media!.alt || 'Protocol scan'}
                    className="w-full"
                  />
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <ReviewForm protocol={protocol} />
      </div>
    </div>
  )
}
