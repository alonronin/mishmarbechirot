'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'
import { revalidatePath } from 'next/cache'
import { getCurrentUser } from '@/app/(frontend)/login/actions'

export async function updateAssignmentLevels(
  levels: { importance: 'critical' | 'high' | 'medium' | 'low'; maxObservers: number }[],
) {
  const user = await getCurrentUser()
  if (!user || user.role !== 'admin') throw new Error('Unauthorized')

  const payload = await getPayload({ config: await config })
  await payload.updateGlobal({
    slug: 'election-settings',
    data: { assignmentLevels: levels },
  })
  revalidatePath('/management/assignment-levels')
}
