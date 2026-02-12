'use client'

import { useActionState, useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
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

  useEffect(() => {
    if (state.success) {
      toast.success('הביקורת נשלחה בהצלחה!')
    }
    if (state.error) {
      toast.error(state.error)
    }
  }, [state])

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
              <div
                key={item.key}
                className="flex cursor-pointer items-center gap-3 rounded-md border p-3 hover:bg-muted"
                onClick={() => toggle(item.key)}
              >
                <Checkbox
                  id={`check-${item.key}`}
                  checked={!!checked[item.key]}
                  onCheckedChange={() => toggle(item.key)}
                  aria-label={item.label}
                />
                <Label htmlFor={`check-${item.key}`} className="cursor-pointer text-sm">
                  {item.label}
                </Label>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="inspection-notes">הערות</Label>
            <Textarea
              id="inspection-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              dir="rtl"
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
