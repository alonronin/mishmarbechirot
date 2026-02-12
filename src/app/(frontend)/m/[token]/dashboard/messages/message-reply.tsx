'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { sendMessage, type MessageState } from '../actions'

const initialState: MessageState = { success: false }

export function MessageReply({ token }: { token: string }) {
  const [state, formAction, isPending] = useActionState(sendMessage, initialState)

  return (
    <Card>
      <CardContent className="p-3">
        <form action={formAction} className="flex flex-col gap-2">
          <input type="hidden" name="token" value={token} />

          {state.error && <p className="text-xs text-destructive">{state.error}</p>}
          {state.success && <p className="text-xs text-green-600">ההודעה נשלחה!</p>}

          <textarea
            name="content"
            rows={2}
            dir="rtl"
            placeholder="כתוב הודעה למטה..."
            required
            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />

          <Button type="submit" disabled={isPending} size="sm" className="self-end">
            {isPending ? 'שולח...' : 'שלח'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
