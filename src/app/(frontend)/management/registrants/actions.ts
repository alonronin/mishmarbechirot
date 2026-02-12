'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'
import { revalidatePath } from 'next/cache'
import { getCurrentUser } from '@/app/(frontend)/login/actions'
import type { Registrant } from '@/payload-types'

async function requireAdmin() {
  const user = await getCurrentUser()
  if (!user || user.role !== 'admin') throw new Error('Unauthorized')
  return user
}

export async function updateRegistrantStatus(id: string, status: Registrant['status']) {
  await requireAdmin()
  const payload = await getPayload({ config: await config })
  await payload.update({ collection: 'registrants', id, data: { status } })
  revalidatePath('/management/registrants')
  revalidatePath(`/management/registrants/${id}`)
}

export async function updateRegistrantProfile(
  id: string,
  data: { firstName: string; lastName: string; phone: string; email?: string },
) {
  await requireAdmin()
  const payload = await getPayload({ config: await config })
  await payload.update({ collection: 'registrants', id, data })
  revalidatePath('/management/registrants')
  revalidatePath(`/management/registrants/${id}`)
}

export async function bulkUpdateStatus(ids: string[], status: Registrant['status']) {
  await requireAdmin()
  const payload = await getPayload({ config: await config })
  await Promise.all(
    ids.map((id) => payload.update({ collection: 'registrants', id, data: { status } })),
  )
  revalidatePath('/management/registrants')
}

export async function deleteRegistrant(id: string) {
  await requireAdmin()
  const payload = await getPayload({ config: await config })
  await payload.delete({ collection: 'registrants', id })
  revalidatePath('/management/registrants')
}
