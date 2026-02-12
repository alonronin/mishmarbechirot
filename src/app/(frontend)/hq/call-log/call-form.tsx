'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { logCall } from './actions'

interface Observer {
  id: string
  firstName: string
  lastName: string
  phone: string
}

export function CallForm({ observers }: { observers: Observer[] }) {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Observer | null>(null)
  const [notes, setNotes] = useState('')
  const [outcome, setOutcome] = useState('contacted')
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const filtered =
    search.length >= 2
      ? observers
          .filter(
            (o) =>
              o.firstName.toLowerCase().includes(search.toLowerCase()) ||
              o.lastName.toLowerCase().includes(search.toLowerCase()) ||
              o.phone.includes(search),
          )
          .slice(0, 10)
      : []

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selected || !notes.trim()) return
    startTransition(async () => {
      await logCall(selected.id, notes, outcome)
      toast.success('Call logged successfully')
      setNotes('')
      setSelected(null)
      setSearch('')
      router.refresh()
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1">
        <Label>Observer</Label>
        {selected ? (
          <div className="flex items-center gap-2">
            <span className="text-sm">
              {selected.firstName} {selected.lastName} ({selected.phone})
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelected(null)
                setSearch('')
              }}
            >
              Change
            </Button>
          </div>
        ) : (
          <div className="relative">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search observer by name or phone..."
              aria-label="Search observer"
            />
            {filtered.length > 0 && (
              <div className="absolute z-10 mt-1 w-full rounded border bg-background shadow-md max-h-48 overflow-auto">
                {filtered.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => {
                      setSelected(o)
                      setSearch('')
                    }}
                    className="w-full text-start px-3 py-2 text-sm hover:bg-muted"
                  >
                    {o.firstName} {o.lastName} - {o.phone}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="space-y-1">
        <Label>Outcome</Label>
        <Select value={outcome} onValueChange={setOutcome}>
          <SelectTrigger aria-label="Call outcome">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="contacted">Contacted</SelectItem>
            <SelectItem value="no_answer">No Answer</SelectItem>
            <SelectItem value="callback">Callback Needed</SelectItem>
            <SelectItem value="issue_resolved">Issue Resolved</SelectItem>
            <SelectItem value="escalated">Escalated</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label>Notes</Label>
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Call notes..."
          rows={3}
        />
      </div>

      <Button type="submit" disabled={isPending || !selected || !notes.trim()}>
        {isPending ? 'Logging...' : 'Log Call'}
      </Button>
    </form>
  )
}
