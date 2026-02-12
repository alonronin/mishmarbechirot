'use client'

import { useState, useTransition } from 'react'
import type { TelemarketingCard as TCard, Registrant, City } from '@/payload-types'
import { updateCardStatus, sendCardSMS, unlockCard, getNextCard } from './actions'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'

const statusColors: Record<TCard['status'], string> = {
  new: 'bg-blue-100 text-blue-800',
  contacted: 'bg-yellow-100 text-yellow-800',
  callback: 'bg-orange-100 text-orange-800',
  completed: 'bg-green-100 text-green-800',
  unreachable: 'bg-red-100 text-red-800',
}

export function TelemarketingCardView({
  initialCard,
  initialStats,
}: {
  initialCard: TCard | null
  initialStats: { total: number; completed: number; remaining: number }
}) {
  const [card, setCard] = useState<TCard | null>(initialCard)
  const [stats, setStats] = useState(initialStats)
  const [notes, setNotes] = useState('')
  const [smsMessage, setSmsMessage] = useState('')
  const [showSms, setShowSms] = useState(false)
  const [isPending, startTransition] = useTransition()

  const registrant = card?.registrant as Registrant | undefined
  const city = registrant?.residenceCity as City | undefined

  function handleStatusUpdate(status: TCard['status']) {
    if (!card) return
    startTransition(async () => {
      const updated = await updateCardStatus(card.id, status, notes || undefined)
      setCard(updated)
      setNotes('')
      toast.success(`Card marked as ${status}`)
      if (status === 'completed' || status === 'unreachable') {
        const result = await getNextCard()
        setCard(result.card)
        setStats(result.stats)
      }
    })
  }

  function handleNextCard() {
    if (card) {
      startTransition(async () => {
        await unlockCard(card.id)
        const result = await getNextCard()
        setCard(result.card)
        setStats(result.stats)
        setNotes('')
      })
    } else {
      startTransition(async () => {
        const result = await getNextCard()
        setCard(result.card)
        setStats(result.stats)
      })
    }
  }

  function handleSendSMS() {
    if (!card || !smsMessage.trim()) return
    startTransition(async () => {
      await sendCardSMS(card.id, smsMessage)
      toast.success('SMS sent')
      setSmsMessage('')
      setShowSms(false)
    })
  }

  const progressPercent = stats.total > 0 ? (stats.completed / stats.total) * 100 : 0

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Stats Bar */}
      <Card>
        <CardContent className="pt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span>Total: {stats.total}</span>
            <span>Completed: {stats.completed}</span>
            <span>Remaining: {stats.remaining}</span>
          </div>
          <Progress value={progressPercent} />
        </CardContent>
      </Card>

      {!card ? (
        <Card>
          <CardContent className="pt-6 text-center space-y-4">
            <p className="text-muted-foreground">No cards available at the moment.</p>
            <Button onClick={handleNextCard} disabled={isPending}>
              {isPending ? 'Loading...' : 'Check for Cards'}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Registrant Info */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">
                  {registrant?.firstName} {registrant?.lastName}
                </CardTitle>
                <Badge className={statusColors[card.status]}>{card.status}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-muted-foreground">Phone: </span>
                  <a href={`tel:${registrant?.phone}`} className="text-blue-600 underline">
                    {registrant?.phone}
                  </a>
                </div>
                {registrant?.email && (
                  <div>
                    <span className="text-muted-foreground">Email: </span>
                    {registrant.email}
                  </div>
                )}
                {city?.name && (
                  <div>
                    <span className="text-muted-foreground">City: </span>
                    {city.name}
                  </div>
                )}
                <div>
                  <span className="text-muted-foreground">Status: </span>
                  {registrant?.status}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Call History */}
          {card.callHistory && card.callHistory.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Call History</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {card.callHistory.map((entry, i) => (
                  <div key={entry.id || i} className="text-sm border-b pb-2 last:border-0">
                    <div className="flex justify-between text-muted-foreground">
                      <span>{new Date(entry.calledAt).toLocaleString()}</span>
                      {entry.outcome && <Badge variant="outline">{entry.outcome}</Badge>}
                    </div>
                    {entry.notes && <p className="mt-1">{entry.notes}</p>}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Notes */}
          <Card>
            <CardContent className="pt-4 space-y-3">
              <Textarea
                placeholder="Call notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-[80px]"
                aria-label="Call notes"
              />

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleStatusUpdate('contacted')}
                  disabled={isPending}
                >
                  {isPending ? 'Updating...' : 'Mark Contacted'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleStatusUpdate('callback')}
                  disabled={isPending}
                >
                  {isPending ? 'Updating...' : 'Schedule Callback'}
                </Button>
                <Button
                  variant="default"
                  onClick={() => handleStatusUpdate('completed')}
                  disabled={isPending}
                >
                  {isPending ? 'Updating...' : 'Mark Completed'}
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => handleStatusUpdate('unreachable')}
                  disabled={isPending}
                >
                  {isPending ? 'Updating...' : 'Mark Unreachable'}
                </Button>
              </div>

              <Separator />

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setShowSms(!showSms)} disabled={isPending}>
                  SMS
                </Button>
                <Button
                  variant="outline"
                  className="ms-auto"
                  onClick={handleNextCard}
                  disabled={isPending}
                >
                  {isPending ? 'Loading...' : 'Next Card'}
                </Button>
              </div>

              {/* SMS Section */}
              {showSms && (
                <div className="space-y-2">
                  <Textarea
                    placeholder="SMS message..."
                    value={smsMessage}
                    onChange={(e) => setSmsMessage(e.target.value)}
                    className="min-h-[60px]"
                    aria-label="SMS message"
                  />
                  <Button
                    size="sm"
                    onClick={handleSendSMS}
                    disabled={isPending || !smsMessage.trim()}
                  >
                    {isPending ? 'Sending...' : 'Send SMS'}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
