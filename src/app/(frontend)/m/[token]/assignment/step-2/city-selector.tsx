'use client'

import { useState, useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CityCombobox } from '@/components/forms/city-combobox'
import { saveCity, type WizardState } from '../actions'

const initialState: WizardState = { success: false }

const importanceLabels: Record<string, string> = {
  critical: 'קריטי',
  high: 'גבוה',
  medium: 'בינוני',
  low: 'נמוך',
}

const importanceColors: Record<string, 'destructive' | 'default' | 'secondary' | 'outline'> = {
  critical: 'destructive',
  high: 'default',
  medium: 'secondary',
  low: 'outline',
}

export function CitySelector({
  token,
  shift,
  cities,
}: {
  token: string
  shift: string
  cities: { id: string; name: string; importance: string }[]
}) {
  const [selected, setSelected] = useState('')
  const [state, formAction, isPending] = useActionState(saveCity, initialState)

  const selectedCity = cities.find((c) => c.id === selected)

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="shift" value={shift} />
      <input type="hidden" name="city" value={selected} />

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <CityCombobox
        cities={cities}
        value={selected}
        onChange={setSelected}
        placeholder="בחר עיר..."
        searchPlaceholder="חפש עיר..."
        emptyMessage="לא נמצאה עיר."
      />

      {selectedCity && (
        <div className="rounded-md border p-3">
          <p className="font-medium">{selectedCity.name}</p>
          <Badge variant={importanceColors[selectedCity.importance] || 'secondary'}>
            {importanceLabels[selectedCity.importance] || selectedCity.importance}
          </Badge>
        </div>
      )}

      <Button type="submit" disabled={!selected || isPending} className="w-full">
        {isPending ? 'ממשיך...' : 'המשך'}
      </Button>
    </form>
  )
}
