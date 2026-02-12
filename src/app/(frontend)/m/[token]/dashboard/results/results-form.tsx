'use client'

import { useActionState, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { submitResults, type ResultsState } from '../actions'

const initialState: ResultsState = { success: false }

export function ResultsForm({ token }: { token: string }) {
  const [state, formAction, isPending] = useActionState(submitResults, initialState)
  const [entries, setEntries] = useState<{ partyLetter: string; votes: string }[]>([
    { partyLetter: '', votes: '' },
  ])

  function addEntry() {
    setEntries([...entries, { partyLetter: '', votes: '' }])
  }

  function updateEntry(index: number, field: 'partyLetter' | 'votes', value: string) {
    const updated = [...entries]
    updated[index] = { ...updated[index], [field]: value }
    setEntries(updated)
  }

  const resultsJson = JSON.stringify(
    entries
      .filter((e) => e.partyLetter && e.votes)
      .map((e) => ({ letter: e.partyLetter, votes: Number(e.votes) })),
  )

  if (state.success) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-lg font-medium text-green-600">התוצאות נשמרו בהצלחה!</p>
          <a
            href={`/m/${token}/dashboard`}
            className="mt-4 block rounded-md bg-primary px-4 py-2 text-primary-foreground"
          >
            חזור ללוח הבקרה
          </a>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="p-4">
        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="token" value={token} />
          <input type="hidden" name="results" value={resultsJson} />

          {state.error && <p className="text-sm text-destructive">{state.error}</p>}

          <div className="space-y-3">
            {entries.map((entry, i) => (
              <div key={i} className="flex gap-2">
                <div className="flex-1">
                  <Label className="text-xs">אות מפלגה</Label>
                  <Input
                    value={entry.partyLetter}
                    onChange={(e) => updateEntry(i, 'partyLetter', e.target.value)}
                    dir="rtl"
                    placeholder="למשל: מחל"
                  />
                </div>
                <div className="w-24">
                  <Label className="text-xs">קולות</Label>
                  <Input
                    type="number"
                    value={entry.votes}
                    onChange={(e) => updateEntry(i, 'votes', e.target.value)}
                    dir="ltr"
                    min={0}
                  />
                </div>
              </div>
            ))}
          </div>

          <Button type="button" variant="outline" onClick={addEntry} className="w-full">
            + הוסף מפלגה
          </Button>

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? 'שומר...' : 'שמור תוצאות'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
