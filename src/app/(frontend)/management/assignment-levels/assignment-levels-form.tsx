'use client'

import { useTransition } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { updateAssignmentLevels } from './actions'

const IMPORTANCE_LEVELS = ['critical', 'high', 'medium', 'low'] as const

type Level = {
  importance: (typeof IMPORTANCE_LEVELS)[number]
  maxObservers: number
  id?: string | null
}

export function AssignmentLevelsForm({ levels }: { levels: Level[] }) {
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (formData: FormData) => {
    const data = IMPORTANCE_LEVELS.map((importance) => ({
      importance,
      maxObservers: parseInt(formData.get(`max_${importance}`) as string, 10) || 0,
    }))
    startTransition(async () => {
      await updateAssignmentLevels(data)
      toast.success('Assignment levels saved')
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Assignment Levels</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={handleSubmit} className="space-y-4">
          {IMPORTANCE_LEVELS.map((importance) => {
            const current = levels.find((l) => l.importance === importance)
            return (
              <div key={importance} className="flex items-center gap-4">
                <Label className="w-24 capitalize">{importance}</Label>
                <Input
                  name={`max_${importance}`}
                  type="number"
                  min={0}
                  defaultValue={current?.maxObservers ?? 0}
                  className="w-32"
                  aria-label={`Max observers for ${importance}`}
                />
                <span className="text-sm text-muted-foreground">max observers</span>
              </div>
            )
          })}
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving...' : 'Save'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
