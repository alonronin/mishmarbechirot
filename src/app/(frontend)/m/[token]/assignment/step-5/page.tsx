import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { Stepper } from '@/components/assignment/stepper'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AgeConfirmation } from './age-confirmation'

export const metadata: Metadata = { title: 'אישור גיל' }

export default async function Step5Page({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<{ shift?: string; city?: string; station?: string; party?: string }>
}) {
  const { token } = await params
  const { shift, city, station, party } = await searchParams

  if (!shift || !city || !station || !party) redirect(`/m/${token}/assignment/step-1`)

  return (
    <div className="space-y-6">
      <Stepper currentStep={5} />
      <Card>
        <CardHeader>
          <CardTitle>אישור גיל</CardTitle>
        </CardHeader>
        <CardContent>
          <AgeConfirmation
            token={token}
            shift={shift}
            city={city}
            station={station}
            party={party}
          />
        </CardContent>
      </Card>
    </div>
  )
}
