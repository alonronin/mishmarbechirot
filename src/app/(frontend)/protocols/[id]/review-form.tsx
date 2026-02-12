'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { submitReview, flagDiscrepancy } from '../actions'
import type { Protocol } from '@/payload-types'

export function ReviewForm({ protocol }: { protocol: Protocol }) {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const [voteDataStr, setVoteDataStr] = useState(
    protocol.voteData ? JSON.stringify(protocol.voteData, null, 2) : '{}',
  )
  const [notes, setNotes] = useState(protocol.notes || '')
  const [scanIssue, setScanIssue] = useState(protocol.scanIssue ?? false)

  const handleSubmit = (status: Protocol['status']) => {
    let voteData: Record<string, unknown> = {}
    try {
      voteData = JSON.parse(voteDataStr)
    } catch {
      toast.error('Invalid JSON for vote data')
      return
    }
    startTransition(async () => {
      await submitReview(protocol.id, { voteData, notes, scanIssue, status })
      toast.success(status === 'reviewed' ? 'Review submitted' : 'Draft saved')
      router.push('/protocols')
    })
  }

  const handleFlag = () => {
    startTransition(async () => {
      await flagDiscrepancy(protocol.id, notes)
      toast.success('Discrepancy flagged')
      router.push('/protocols')
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Review Form</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="voteData">Vote Data (JSON)</Label>
          <Textarea
            id="voteData"
            value={voteDataStr}
            onChange={(e) => setVoteDataStr(e.target.value)}
            className="min-h-40 font-mono text-xs"
          />
        </div>
        <div>
          <Label htmlFor="notes">Notes</Label>
          <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            id="scanIssue"
            checked={scanIssue}
            onCheckedChange={(checked) => setScanIssue(checked === true)}
          />
          <Label htmlFor="scanIssue">Scan Issue</Label>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => handleSubmit('reviewed')} disabled={isPending}>
            {isPending ? 'Saving...' : 'Mark Reviewed'}
          </Button>
          <Button variant="destructive" onClick={handleFlag} disabled={isPending}>
            {isPending ? 'Flagging...' : 'Flag Discrepancy'}
          </Button>
          <Button
            variant="secondary"
            onClick={() => handleSubmit('in_review')}
            disabled={isPending}
          >
            {isPending ? 'Saving...' : 'Save Draft'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
