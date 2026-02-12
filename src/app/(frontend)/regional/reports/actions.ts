'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'
import { revalidatePath } from 'next/cache'
import { getCurrentUser } from '@/app/(frontend)/login/actions'
import type { Report } from '@/payload-types'

async function requireRegionalUser() {
  const user = await getCurrentUser()
  if (!user || !['admin', 'regional_observer'].includes(user.role)) {
    throw new Error('Unauthorized')
  }
  return user
}

export async function updateRegionalReportStatus(reportId: string, status: Report['status']) {
  await requireRegionalUser()
  const payload = await getPayload({ config: await config })
  await payload.update({
    collection: 'reports',
    id: reportId,
    data: { status },
  })
  revalidatePath('/regional/reports')
}
