'use client'

import { useActionState, useEffect } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { verifyIdentity, type VerifyState } from './actions'

const initialState: VerifyState = { success: false }

export function VerifyForm({ token, registrantName }: { token: string; registrantName: string }) {
  const [state, formAction, isPending] = useActionState(verifyIdentity, initialState)

  useEffect(() => {
    if (state.error) {
      toast.error(state.error)
    }
  }, [state])

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">אימות זהות</CardTitle>
        <CardDescription>שלום {registrantName}, הזינו את מספר תעודת הזהות לאימות.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="token" value={token} />

          {state.error && <p className="text-sm text-destructive">{state.error}</p>}

          <div className="flex flex-col gap-2">
            <Label htmlFor="idNumber">מספר תעודת זהות</Label>
            <Input
              id="idNumber"
              name="idNumber"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{5,9}"
              maxLength={9}
              required
              dir="ltr"
              placeholder="000000000"
            />
          </div>

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? 'מאמת...' : 'אמת זהות'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
