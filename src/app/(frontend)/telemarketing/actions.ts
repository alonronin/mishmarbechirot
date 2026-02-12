'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'
import { getCurrentUser } from '@/app/(frontend)/login/actions'
import { sendTelemarketingSMS } from '@/lib/sms'
import type { TelemarketingCard, Registrant } from '@/payload-types'

async function requireTelemarketer() {
  const user = await getCurrentUser()
  if (!user || (user.role !== 'telemarketer' && user.role !== 'admin')) {
    throw new Error('Unauthorized')
  }
  return user
}

export async function getNextCard(): Promise<{
  card: TelemarketingCard | null
  stats: { total: number; completed: number; remaining: number }
}> {
  const user = await requireTelemarketer()
  const payload = await getPayload({ config: await config })

  const thirtyMinAgo = new Date(Date.now() - 30 * 60 * 1000).toISOString()

  // Get stats
  const allCards = await payload.count({ collection: 'telemarketing-cards' })
  const completedCards = await payload.count({
    collection: 'telemarketing-cards',
    where: { status: { in: ['completed', 'unreachable'] } },
  })
  const stats = {
    total: allCards.totalDocs,
    completed: completedCards.totalDocs,
    remaining: allCards.totalDocs - completedCards.totalDocs,
  }

  // Find next available card: not completed/unreachable, and either unlocked or lock expired
  const available = await payload.find({
    collection: 'telemarketing-cards',
    where: {
      and: [
        { status: { not_in: ['completed', 'unreachable'] } },
        {
          or: [
            { lockedBy: { equals: null } },
            { lockedBy: { exists: false } },
            { lockedAt: { less_than: thirtyMinAgo } },
          ],
        },
      ],
    },
    limit: 1,
    sort: 'createdAt',
    depth: 2,
  })

  if (available.docs.length === 0) {
    return { card: null, stats }
  }

  const card = available.docs[0]

  // Lock the card for this user
  const locked = await payload.update({
    collection: 'telemarketing-cards',
    id: card.id,
    data: {
      lockedBy: user.id,
      lockedAt: new Date().toISOString(),
    },
    depth: 2,
  })

  return { card: locked, stats }
}

export async function updateCardStatus(
  cardId: string,
  status: TelemarketingCard['status'],
  notes?: string,
): Promise<TelemarketingCard> {
  await requireTelemarketer()
  const payload = await getPayload({ config: await config })

  const existing = await payload.findByID({
    collection: 'telemarketing-cards',
    id: cardId,
  })

  const newEntry = {
    calledAt: new Date().toISOString(),
    outcome: status,
    notes: notes || undefined,
  }

  const updated = await payload.update({
    collection: 'telemarketing-cards',
    id: cardId,
    data: {
      status,
      callHistory: [...(existing.callHistory || []), newEntry],
      // Unlock if completed or unreachable
      ...(status === 'completed' || status === 'unreachable'
        ? { lockedBy: null, lockedAt: null }
        : {}),
    },
    depth: 2,
  })

  return updated
}

export async function sendCardSMS(cardId: string, message: string): Promise<{ success: boolean }> {
  await requireTelemarketer()
  const payload = await getPayload({ config: await config })

  const card = await payload.findByID({
    collection: 'telemarketing-cards',
    id: cardId,
    depth: 1,
  })

  const registrant = card.registrant as Registrant
  if (!registrant?.phone) {
    return { success: false }
  }

  const result = await sendTelemarketingSMS(registrant.phone, message, registrant.id)
  return { success: result.success }
}

export async function unlockCard(cardId: string): Promise<void> {
  await requireTelemarketer()
  const payload = await getPayload({ config: await config })

  await payload.update({
    collection: 'telemarketing-cards',
    id: cardId,
    data: {
      lockedBy: null,
      lockedAt: null,
    },
  })
}

export async function logCall(
  cardId: string,
  outcome: string,
  notes?: string,
  duration?: number,
): Promise<TelemarketingCard> {
  await requireTelemarketer()
  const payload = await getPayload({ config: await config })

  const existing = await payload.findByID({
    collection: 'telemarketing-cards',
    id: cardId,
  })

  const newEntry = {
    calledAt: new Date().toISOString(),
    outcome,
    notes: notes || undefined,
    duration: duration || undefined,
  }

  const updated = await payload.update({
    collection: 'telemarketing-cards',
    id: cardId,
    data: {
      callHistory: [...(existing.callHistory || []), newEntry],
    },
    depth: 2,
  })

  return updated
}
