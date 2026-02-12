'use client'

import { useActionState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { updateProfile, type ProfileState } from './actions'

const initialState: ProfileState = { success: false }

export function ProfileForm({
  token,
  firstName,
  lastName,
  email,
}: {
  token: string
  firstName: string
  lastName: string
  email: string
}) {
  const [state, formAction, isPending] = useActionState(updateProfile, initialState)

  useEffect(() => {
    if (state.success) {
      toast.success('הפרטים עודכנו בהצלחה.')
    }
    if (state.error) {
      toast.error(state.error)
    }
  }, [state])

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="token" value={token} />

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}
      {state.success && <p className="text-sm text-green-600">הפרטים עודכנו בהצלחה.</p>}

      <div className="flex flex-col gap-2">
        <Label htmlFor="firstName">שם פרטי</Label>
        <Input id="firstName" name="firstName" defaultValue={firstName} dir="rtl" required />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="lastName">שם משפחה</Label>
        <Input id="lastName" name="lastName" defaultValue={lastName} dir="rtl" required />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="email">דוא"ל (אופציונלי)</Label>
        <Input id="email" name="email" type="email" defaultValue={email} dir="ltr" />
      </div>

      <Button type="submit" disabled={isPending} variant="outline" className="w-full">
        {isPending ? 'שומר...' : 'עדכן פרטים'}
      </Button>
    </form>
  )
}
