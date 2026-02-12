'use client'

import { useState, useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { createAssignment, type WizardState } from '../actions'

const initialState: WizardState = { success: false }

export function AgeConfirmation({
  token,
  shift,
  city,
  station,
  party,
}: {
  token: string
  shift: string
  city: string
  station: string
  party: string
}) {
  const [confirmed, setConfirmed] = useState(false)
  const [state, formAction, isPending] = useActionState(createAssignment, initialState)

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="shift" value={shift} />
      <input type="hidden" name="city" value={city} />
      <input type="hidden" name="station" value={station} />
      <input type="hidden" name="party" value={party} />

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <div className="rounded-lg border p-4">
        <p className="mb-4 text-sm leading-relaxed">
          על פי חוק הבחירות, משקיף חייב להיות מעל גיל 17. בלחיצה על האישור מטה, אני מאשר/ת שגילי מעל
          17 ושאני כשיר/ה לשמש כמשקיף/ה ביום הבחירות.
        </p>
        <div className="flex cursor-pointer items-start gap-3">
          <Checkbox
            id="ageConfirmed"
            name="ageConfirmed"
            checked={confirmed}
            onCheckedChange={(checked) => setConfirmed(checked === true)}
            aria-label="אישור גיל מעל 17"
          />
          <Label htmlFor="ageConfirmed" className="cursor-pointer text-sm font-medium">
            אני מאשר/ת שגילי מעל 17
          </Label>
        </div>
      </div>

      <Button type="submit" disabled={!confirmed || isPending} className="w-full">
        {isPending ? 'שומר שיבוץ...' : 'אשר ושמור שיבוץ'}
      </Button>
    </form>
  )
}
