'use client'

import { useActionState, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { submitInspection, type InspectionState } from '../actions'

const initialState: InspectionState = { success: false }

const checklistItems = [
  { key: 'signage', label: 'שילוט תקין בכניסה לקלפי' },
  { key: 'accessibility', label: 'נגישות לנכים' },
  { key: 'voterList', label: 'רשימת בוחרים זמינה' },
  { key: 'ballotBox', label: 'קלפי תקינה ואטומה' },
  { key: 'screens', label: 'מסכי הצבעה תקינים' },
  { key: 'envelopes', label: 'מעטפות ופתקים זמינים' },
  { key: 'committeePresent', label: 'חברי ועדה נוכחים' },
  { key: 'calmAtmosphere', label: 'אווירה רגועה' },
  { key: 'noPropaganda', label: 'אין תעמולת בחירות בסביבה' },
  { key: 'properIdentification', label: 'זיהוי בוחרים תקין' },
]

export function InspectionForm({ token }: { token: string }) {
  const [state, formAction, isPending] = useActionState(submitInspection, initialState)
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [notes, setNotes] = useState('')

  function toggle(key: string) {
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const inspectionJson = JSON.stringify({
    items: checklistItems.map((item) => ({
      key: item.key,
      label: item.label,
      checked: !!checked[item.key],
    })),
    notes,
  })

  return (
    <Card>
      <CardContent className="p-4">
        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="token" value={token} />
          <input type="hidden" name="inspection" value={inspectionJson} />

          {state.error && <p className="text-sm text-destructive">{state.error}</p>}

          <div className="space-y-2">
            {checklistItems.map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center gap-3 rounded-md border p-3 hover:bg-muted"
              >
                <input
                  type="checkbox"
                  checked={!!checked[item.key]}
                  onChange={() => toggle(item.key)}
                  className="h-5 w-5"
                />
                <span className="text-sm">{item.label}</span>
              </label>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">הערות</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              dir="rtl"
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="הערות נוספות..."
            />
          </div>

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? 'שולח...' : 'שלח ביקורת'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
