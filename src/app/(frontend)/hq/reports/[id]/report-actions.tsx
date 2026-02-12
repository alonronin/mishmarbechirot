'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  updateReportStatus,
  addReportTags,
  sendReplyToObserver,
  forwardToRegional,
} from '../actions'
import type { Report } from '@/payload-types'

const TAG_OPTIONS = ['urgent', 'violence', 'irregularity', 'technical', 'legal'] as const

export function StatusSelector({
  reportId,
  currentStatus,
}: {
  reportId: string
  currentStatus: Report['status']
}) {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const value = e.target.value as Report['status']
    startTransition(async () => {
      await updateReportStatus(reportId, value)
      router.refresh()
    })
  }

  return (
    <select
      value={currentStatus}
      onChange={handleChange}
      disabled={isPending}
      className="border rounded px-2 py-1 text-sm bg-background"
    >
      <option value="new">New</option>
      <option value="in_progress">In Progress</option>
      <option value="handled">Handled</option>
    </select>
  )
}

export function TagManager({
  reportId,
  currentTags,
}: {
  reportId: string
  currentTags: Report['tags']
}) {
  const [tags, setTags] = useState<string[]>(currentTags || [])
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function toggleTag(tag: string) {
    const next = tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag]
    setTags(next)
    startTransition(async () => {
      await addReportTags(reportId, next as NonNullable<Report['tags']>)
      router.refresh()
    })
  }

  return (
    <div className="flex gap-1 flex-wrap">
      {TAG_OPTIONS.map((tag) => (
        <Badge
          key={tag}
          variant={tags.includes(tag) ? 'default' : 'outline'}
          className="cursor-pointer"
          onClick={() => !isPending && toggleTag(tag)}
        >
          {tag}
        </Badge>
      ))}
    </div>
  )
}

export function ReplyForm({ reportId }: { reportId: string }) {
  const [content, setContent] = useState('')
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!content.trim()) return
    startTransition(async () => {
      await sendReplyToObserver(reportId, content)
      setContent('')
      router.refresh()
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Reply to observer..."
        rows={3}
      />
      <Button type="submit" size="sm" disabled={isPending || !content.trim()}>
        {isPending ? 'Sending...' : 'Send Reply (SMS)'}
      </Button>
    </form>
  )
}

export function ForwardButton({
  reportId,
  alreadyForwarded,
}: {
  reportId: string
  alreadyForwarded: boolean
}) {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function handleClick() {
    startTransition(async () => {
      await forwardToRegional(reportId)
      router.refresh()
    })
  }

  if (alreadyForwarded) {
    return <Badge variant="secondary">Forwarded to Regional</Badge>
  }

  return (
    <Button variant="outline" size="sm" onClick={handleClick} disabled={isPending}>
      {isPending ? 'Forwarding...' : 'Forward to Regional'}
    </Button>
  )
}
