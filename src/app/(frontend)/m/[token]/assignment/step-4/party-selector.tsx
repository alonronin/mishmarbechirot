'use client'

import { useState, useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { saveParty, type WizardState } from '../actions'

const initialState: WizardState = { success: false }

type PartyOption = {
  id: string
  name: string
  letter: string
}

export function PartySelector({
  token,
  shift,
  city,
  station,
  parties,
}: {
  token: string
  shift: string
  city: string
  station: string
  parties: PartyOption[]
}) {
  const [selected, setSelected] = useState('')
  const [state, formAction, isPending] = useActionState(saveParty, initialState)

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="shift" value={shift} />
      <input type="hidden" name="city" value={city} />
      <input type="hidden" name="station" value={station} />
      <input type="hidden" name="party" value={selected} />

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <div className="grid gap-3">
        {parties.map((party) => (
          <button
            key={party.id}
            type="button"
            onClick={() => setSelected(party.id)}
            className={cn(
              'rounded-lg border p-4 text-start transition-colors',
              selected === party.id
                ? 'border-primary bg-primary/5 ring-2 ring-primary'
                : 'hover:bg-muted',
            )}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">{party.name}</span>
              <span className="rounded bg-muted px-2 py-0.5 text-sm font-mono">{party.letter}</span>
            </div>
          </button>
        ))}
      </div>

      <Button type="submit" disabled={!selected || isPending} className="w-full">
        {isPending ? 'ממשיך...' : 'המשך'}
      </Button>
    </form>
  )
}
