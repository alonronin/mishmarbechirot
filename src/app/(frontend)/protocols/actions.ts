'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'
import { revalidatePath } from 'next/cache'
import { getCurrentUser } from '@/app/(frontend)/login/actions'
import type { Protocol } from '@/payload-types'

async function requireReviewer() {
  const user = await getCurrentUser()
  if (!user || (user.role !== 'protocol_reviewer' && user.role !== 'admin')) {
    throw new Error('Unauthorized')
  }
  return user
}

export async function submitReview(
  protocolId: string,
  data: {
    voteData: Record<string, unknown>
    notes: string
    scanIssue: boolean
    status: Protocol['status']
  },
) {
  await requireReviewer()
  const payload = await getPayload({ config: await config })
  await payload.update({
    collection: 'protocols',
    id: protocolId,
    data: {
      voteData: data.voteData,
      notes: data.notes,
      scanIssue: data.scanIssue,
      status: data.status,
    },
  })
  revalidatePath('/protocols')
  revalidatePath(`/protocols/${protocolId}`)
}

export async function flagDiscrepancy(protocolId: string, notes: string) {
  await requireReviewer()
  const payload = await getPayload({ config: await config })
  await payload.update({
    collection: 'protocols',
    id: protocolId,
    data: { status: 'has_discrepancy', notes },
  })
  revalidatePath('/protocols')
  revalidatePath(`/protocols/${protocolId}`)
}
