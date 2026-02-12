'use client'

import { useActionState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { sendMessage, type MessageState } from '../actions'

const initialState: MessageState = { success: false }

export function MessageReply({ token }: { token: string }) {
  const [state, formAction, isPending] = useActionState(sendMessage, initialState)

  useEffect(() => {
    if (state.success) {
      toast.success('ההודעה נשלחה!')
    }
    if (state.error) {
      toast.error(state.error)
    }
  }, [state])

  return (
    <Card>
      <CardContent className="p-3">
        <form action={formAction} className="flex flex-col gap-2">
          <input type="hidden" name="token" value={token} />

          {state.error && <p className="text-xs text-destructive">{state.error}</p>}
          {state.success && <p className="text-xs text-green-600">ההודעה נשלחה!</p>}

          <Textarea
            name="content"
            rows={2}
            dir="rtl"
            placeholder="כתוב הודעה למטה..."
            required
            aria-label="תוכן הודעה"
          />

          <Button type="submit" disabled={isPending} size="sm" className="self-end">
            {isPending ? 'שולח...' : 'שלח'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
