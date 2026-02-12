import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Metadata } from 'next'
import { Stepper } from '@/components/assignment/stepper'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ShiftSelector } from './shift-selector'

export const metadata: Metadata = { title: 'בחירת משמרת' }

export default async function Step1Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const payload = await getPayload({ config: await config })
  const settings = await payload.findGlobal({ slug: 'election-settings' })

  const shifts = [
    {
      value: 'morning',
      label: 'בוקר',
      desc: `${settings.shiftTimes?.morningStart || '06:30'} - ${settings.shiftTimes?.morningEnd || '14:00'}`,
    },
    {
      value: 'evening',
      label: 'ערב',
      desc: `${settings.shiftTimes?.eveningStart || '14:00'} - ${settings.shiftTimes?.eveningEnd || '22:00'}`,
    },
    {
      value: 'double',
      label: 'כפולה (יום שלם)',
      desc: `${settings.shiftTimes?.morningStart || '06:30'} - ${settings.shiftTimes?.eveningEnd || '22:00'}`,
    },
  ]

  if (settings.countingShiftEnabled) {
    shifts.push({
      value: 'counting',
      label: 'ספירה',
      desc: `${settings.shiftTimes?.countingStart || '22:00'} - סיום`,
    })
  }

  return (
    <div className="space-y-6">
      <Stepper currentStep={1} />
      <Card>
        <CardHeader>
          <CardTitle>בחר משמרת</CardTitle>
        </CardHeader>
        <CardContent>
          <ShiftSelector token={token} shifts={shifts} />
        </CardContent>
      </Card>
    </div>
  )
}
