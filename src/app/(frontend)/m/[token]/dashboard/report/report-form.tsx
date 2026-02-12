'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { submitReport, type ReportState } from '../actions'

const initialState: ReportState = { success: false }

const reportTypes = [
  { value: 'report_to_hq', label: 'דיווח כללי למטה' },
  { value: 'arrival', label: 'הגעה לקלפי' },
  { value: 'committee_check', label: 'בדיקת ועדה' },
  { value: 'ballot_open', label: 'פתיחת קלפי' },
  { value: 'ballot_close', label: 'סגירת קלפי' },
  { value: 'shift_end', label: 'סיום משמרת' },
]

const urgencyOptions = [
  { value: 'blue', label: 'רגיל (כחול)' },
  { value: 'yellow', label: 'דחוף (צהוב)' },
  { value: 'red', label: 'חירום (אדום)' },
]

export function ReportForm({ token }: { token: string }) {
  const [state, formAction, isPending] = useActionState(submitReport, initialState)

  if (state.success) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-lg font-medium text-green-600">הדיווח נשלח בהצלחה!</p>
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

          {state.error && <p className="text-sm text-destructive">{state.error}</p>}

          <div className="flex flex-col gap-2">
            <Label>סוג דיווח</Label>
            <Select name="type" required>
              <SelectTrigger>
                <SelectValue placeholder="בחר סוג..." />
              </SelectTrigger>
              <SelectContent>
                {reportTypes.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label>דחיפות</Label>
            <Select name="urgency">
              <SelectTrigger>
                <SelectValue placeholder="בחר דחיפות..." />
              </SelectTrigger>
              <SelectContent>
                {urgencyOptions.map((u) => (
                  <SelectItem key={u.value} value={u.value}>
                    {u.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="title">כותרת</Label>
            <Input id="title" name="title" required dir="rtl" />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="description">תיאור</Label>
            <textarea
              id="description"
              name="description"
              rows={4}
              dir="rtl"
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? 'שולח...' : 'שלח דיווח'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
