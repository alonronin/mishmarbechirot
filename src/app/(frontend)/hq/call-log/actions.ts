'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'
import { revalidatePath } from 'next/cache'
import { getCurrentUser } from '@/app/(frontend)/login/actions'

export async function logCall(registrantId: string, notes: string, outcome: string) {
  const user = await getCurrentUser()
  if (!user || !['admin', 'hq_operator'].includes(user.role)) {
    throw new Error('Unauthorized')
  }

  const payload = await getPayload({ config: await config })

  await payload.create({
    collection: 'hq-messages',
    data: {
      registrant: registrantId,
      direction: 'to_observer',
      content: `[Call Log] ${outcome}: ${notes}`,
      sentBy: user.id,
    },
  })

  revalidatePath('/hq/call-log')
}
