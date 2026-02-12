'use client'

import { useState, useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { saveShift, type WizardState } from '../actions'

const initialState: WizardState = { success: false }

export function ShiftSelector({
  token,
  shifts,
}: {
  token: string
  shifts: { value: string; label: string; desc: string }[]
}) {
  const [selected, setSelected] = useState('')
  const [state, formAction, isPending] = useActionState(saveShift, initialState)

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="shift" value={selected} />

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <div className="grid gap-3">
        {shifts.map((shift) => (
          <button
            key={shift.value}
            type="button"
            onClick={() => setSelected(shift.value)}
            className={cn(
              'rounded-lg border p-4 text-start transition-colors',
              selected === shift.value
                ? 'border-primary bg-primary/5 ring-2 ring-primary'
                : 'hover:bg-muted',
            )}
          >
            <p className="font-medium">{shift.label}</p>
            <p className="text-sm text-muted-foreground">{shift.desc}</p>
          </button>
        ))}
      </div>

      <Button type="submit" disabled={!selected || isPending} className="w-full">
        {isPending ? 'ממשיך...' : 'המשך'}
      </Button>
    </form>
  )
}
