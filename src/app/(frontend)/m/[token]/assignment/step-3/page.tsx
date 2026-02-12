import { getPayload } from 'payload'
import config from '@/payload.config'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { Stepper } from '@/components/assignment/stepper'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StationSelector } from './station-selector'

export const metadata: Metadata = { title: 'בחירת קלפי' }

export default async function Step3Page({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<{ shift?: string; city?: string }>
}) {
  const { token } = await params
  const { shift, city } = await searchParams

  if (!shift || !city) redirect(`/m/${token}/assignment/step-1`)

  const payload = await getPayload({ config: await config })

  const { docs: stations } = await payload.find({
    collection: 'polling-stations',
    where: { city: { equals: city } },
    sort: 'stationNumber',
    limit: 0,
    locale: 'he',
  })

  const stationOptions = stations.map((s) => ({
    id: s.id,
    stationNumber: s.stationNumber,
    address: s.address || '',
    locationName: s.locationName || '',
    voterCount: s.voterCount || 0,
  }))

  return (
    <div className="space-y-6">
      <Stepper currentStep={3} />
      <Card>
        <CardHeader>
          <CardTitle>בחר קלפי</CardTitle>
        </CardHeader>
        <CardContent>
          <StationSelector token={token} shift={shift} city={city} stations={stationOptions} />
        </CardContent>
      </Card>
    </div>
  )
}
