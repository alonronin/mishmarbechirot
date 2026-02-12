import { getPayload } from 'payload'
import config from '@/payload.config'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export const metadata: Metadata = { title: 'אישור שיבוץ' }

const shiftLabels: Record<string, string> = {
  morning: 'בוקר',
  evening: 'ערב',
  counting: 'ספירה',
  double: 'כפולה',
}

export default async function ConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<{ shift?: string; city?: string; station?: string; party?: string }>
}) {
  const { token } = await params
  const { shift, city: cityId, station: stationId, party: partyId } = await searchParams

  if (!shift || !cityId || !stationId || !partyId) redirect(`/m/${token}/assignment`)

  const payload = await getPayload({ config: await config })

  const [city, station, party] = await Promise.all([
    payload.findByID({ collection: 'cities', id: cityId, locale: 'he' }),
    payload.findByID({ collection: 'polling-stations', id: stationId, locale: 'he' }),
    payload.findByID({ collection: 'parties', id: partyId, locale: 'he' }),
  ])

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">השיבוץ נשמר בהצלחה!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-muted p-4 space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">משמרת</span>
              <Badge>{shiftLabels[shift] || shift}</Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">עיר</span>
              <span className="font-medium">{city.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">קלפי</span>
              <span className="font-medium">{station.stationNumber}</span>
            </div>
            {station.address && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">כתובת</span>
                <span className="text-sm">{station.address}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">מפלגה</span>
              <span className="font-medium">
                {party.name} ({party.letter})
              </span>
            </div>
          </div>

          <a
            href={`/m/${token}/dashboard`}
            className="block w-full rounded-md bg-primary px-4 py-3 text-center font-medium text-primary-foreground hover:bg-primary/90"
          >
            עבור ללוח הבקרה
          </a>
        </CardContent>
      </Card>
    </div>
  )
}
