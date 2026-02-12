'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'
import { revalidatePath } from 'next/cache'
import { getCurrentUser } from '@/app/(frontend)/login/actions'

async function requireAdmin() {
  const user = await getCurrentUser()
  if (!user || user.role !== 'admin') throw new Error('Unauthorized')
  return user
}

export async function assignProtocol(protocolId: string, reviewerId: string) {
  await requireAdmin()
  const payload = await getPayload({ config: await config })
  await payload.update({
    collection: 'protocols',
    id: protocolId,
    data: { assignedReviewer: reviewerId, status: 'in_review' },
  })
  revalidatePath('/protocols-management')
  revalidatePath('/protocols-management/reviewers')
}

export async function reassignProtocol(protocolId: string, reviewerId: string) {
  await requireAdmin()
  const payload = await getPayload({ config: await config })
  await payload.update({
    collection: 'protocols',
    id: protocolId,
    data: { assignedReviewer: reviewerId },
  })
  revalidatePath('/protocols-management')
  revalidatePath('/protocols-management/reviewers')
}

export async function bulkAssign(protocolIds: string[], reviewerId: string) {
  await requireAdmin()
  const payload = await getPayload({ config: await config })
  await Promise.all(
    protocolIds.map((id) =>
      payload.update({
        collection: 'protocols',
        id,
        data: { assignedReviewer: reviewerId, status: 'in_review' },
      }),
    ),
  )
  revalidatePath('/protocols-management')
  revalidatePath('/protocols-management/reviewers')
}
