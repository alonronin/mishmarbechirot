import { getPayload } from 'payload'
import config from '@/payload.config'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { Stepper } from '@/components/assignment/stepper'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CitySelector } from './city-selector'

export const metadata: Metadata = { title: 'בחירת עיר' }

export default async function Step2Page({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<{ shift?: string }>
}) {
  const { token } = await params
  const { shift } = await searchParams

  if (!shift) redirect(`/m/${token}/assignment/step-1`)

  const payload = await getPayload({ config: await config })

  const { docs: cities } = await payload.find({
    collection: 'cities',
    where: { isBlocked: { not_equals: true } },
    sort: 'name',
    limit: 0,
    locale: 'he',
  })

  // Sort by importance: critical > high > medium > low
  const importanceOrder = { critical: 0, high: 1, medium: 2, low: 3 }
  const sortedCities = cities.sort((a, b) => {
    const aOrder = importanceOrder[a.importance || 'medium']
    const bOrder = importanceOrder[b.importance || 'medium']
    return aOrder - bOrder
  })

  const cityOptions = sortedCities.map((city) => ({
    id: city.id,
    name: city.name,
    importance: city.importance || 'medium',
  }))

  return (
    <div className="space-y-6">
      <Stepper currentStep={2} />
      <Card>
        <CardHeader>
          <CardTitle>בחר עיר</CardTitle>
        </CardHeader>
        <CardContent>
          <CitySelector token={token} shift={shift} cities={cityOptions} />
        </CardContent>
      </Card>
    </div>
  )
}
