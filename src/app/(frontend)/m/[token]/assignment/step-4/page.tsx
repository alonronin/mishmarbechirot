import { getPayload } from 'payload'
import config from '@/payload.config'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { Stepper } from '@/components/assignment/stepper'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PartySelector } from './party-selector'

export const metadata: Metadata = { title: 'בחירת מפלגה' }

export default async function Step4Page({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<{ shift?: string; city?: string; station?: string }>
}) {
  const { token } = await params
  const { shift, city, station } = await searchParams

  if (!shift || !city || !station) redirect(`/m/${token}/assignment/step-1`)

  const payload = await getPayload({ config: await config })

  const { docs: parties } = await payload.find({
    collection: 'parties',
    where: { isCooperating: { equals: true } },
    sort: 'name',
    limit: 0,
    locale: 'he',
  })

  const partyOptions = parties.map((p) => ({
    id: p.id,
    name: p.name,
    letter: p.letter,
  }))

  return (
    <div className="space-y-6">
      <Stepper currentStep={4} />
      <Card>
        <CardHeader>
          <CardTitle>בחר מפלגה</CardTitle>
        </CardHeader>
        <CardContent>
          <PartySelector
            token={token}
            shift={shift}
            city={city}
            station={station}
            parties={partyOptions}
          />
        </CardContent>
      </Card>
    </div>
  )
}
