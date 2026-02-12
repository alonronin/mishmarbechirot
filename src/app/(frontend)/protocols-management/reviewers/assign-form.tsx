'use client'

import { useState, useTransition } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { toast } from 'sonner'
import { bulkAssign } from '../actions'
import type { Protocol, PollingStation, City, User } from '@/payload-types'

export function AssignForm({
  unassigned,
  reviewers,
}: {
  unassigned: Protocol[]
  reviewers: User[]
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [reviewerId, setReviewerId] = useState<string>('')
  const [isPending, startTransition] = useTransition()

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleAssign = () => {
    if (!reviewerId || selected.size === 0) return
    startTransition(async () => {
      await bulkAssign(Array.from(selected), reviewerId)
      toast.success(`${selected.size} protocols assigned`)
      setSelected(new Set())
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Assign Protocols</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <Select value={reviewerId} onValueChange={setReviewerId}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Select reviewer" />
            </SelectTrigger>
            <SelectContent>
              {reviewers.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.firstName ?? ''} {r.lastName ?? ''} ({r.email})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleAssign} disabled={isPending || !reviewerId || selected.size === 0}>
            {isPending ? 'Assigning...' : `Assign ${selected.size > 0 ? `(${selected.size})` : ''}`}
          </Button>
        </div>

        {unassigned.length === 0 ? (
          <p className="text-sm text-muted-foreground">No unassigned protocols</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Checkbox
                    checked={selected.size === unassigned.length && unassigned.length > 0}
                    onCheckedChange={() => {
                      if (selected.size === unassigned.length) setSelected(new Set())
                      else setSelected(new Set(unassigned.map((p) => p.id)))
                    }}
                  />
                </TableHead>
                <TableHead>Station</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {unassigned.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <Checkbox
                      checked={selected.has(p.id)}
                      onCheckedChange={() => toggleSelect(p.id)}
                    />
                  </TableCell>
                  <TableCell>
                    {typeof p.pollingStation !== 'string'
                      ? (p.pollingStation as PollingStation).stationNumber
                      : p.pollingStation}
                  </TableCell>
                  <TableCell>
                    {typeof p.city !== 'string' ? (p.city as City).name : p.city}
                  </TableCell>
                  <TableCell className="capitalize">{p.status.replace('_', ' ')}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
