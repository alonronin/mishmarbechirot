'use client'

import { useState, useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { saveStation, type WizardState } from '../actions'

const initialState: WizardState = { success: false }

type StationOption = {
  id: string
  stationNumber: string
  address: string
  locationName: string
  voterCount: number
}

export function StationSelector({
  token,
  shift,
  city,
  stations,
}: {
  token: string
  shift: string
  city: string
  stations: StationOption[]
}) {
  const [selected, setSelected] = useState('')
  const [state, formAction, isPending] = useActionState(saveStation, initialState)

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="shift" value={shift} />
      <input type="hidden" name="city" value={city} />
      <input type="hidden" name="station" value={selected} />

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      {stations.length === 0 ? (
        <p className="text-center text-muted-foreground">אין קלפיות זמינות בעיר זו.</p>
      ) : (
        <div className="max-h-96 space-y-2 overflow-y-auto">
          {stations.map((station) => (
            <button
              key={station.id}
              type="button"
              onClick={() => setSelected(station.id)}
              className={cn(
                'w-full rounded-lg border p-3 text-start transition-colors',
                selected === station.id
                  ? 'border-primary bg-primary/5 ring-2 ring-primary'
                  : 'hover:bg-muted',
              )}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">קלפי {station.stationNumber}</span>
                {station.voterCount > 0 && (
                  <span className="text-xs text-muted-foreground">{station.voterCount} בוחרים</span>
                )}
              </div>
              {station.locationName && (
                <p className="text-sm text-muted-foreground">{station.locationName}</p>
              )}
              {station.address && (
                <p className="text-xs text-muted-foreground">{station.address}</p>
              )}
            </button>
          ))}
        </div>
      )}

      <Button type="submit" disabled={!selected || isPending} className="w-full">
        {isPending ? 'ממשיך...' : 'המשך'}
      </Button>
    </form>
  )
}
