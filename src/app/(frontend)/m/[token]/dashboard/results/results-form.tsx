'use client'

import { useActionState, useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { submitResults, type ResultsState } from '../actions'

const initialState: ResultsState = { success: false }

export function ResultsForm({ token }: { token: string }) {
  const [state, formAction, isPending] = useActionState(submitResults, initialState)
  const [entries, setEntries] = useState<{ partyLetter: string; votes: string }[]>([
    { partyLetter: '', votes: '' },
  ])

  useEffect(() => {
    if (state.success) {
      toast.success('התוצאות נשמרו בהצלחה!')
    }
    if (state.error) {
      toast.error(state.error)
    }
  }, [state])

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
          <Button asChild className="mt-4">
            <a href={`/m/${token}/dashboard`}>חזור ללוח הבקרה</a>
          </Button>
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
                    aria-label={`אות מפלגה ${i + 1}`}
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
                    aria-label={`קולות ${i + 1}`}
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
