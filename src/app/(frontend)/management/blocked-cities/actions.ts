'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'
import { revalidatePath } from 'next/cache'
import { getCurrentUser } from '@/app/(frontend)/login/actions'

export async function toggleCityBlocked(cityId: string, isBlocked: boolean) {
  const user = await getCurrentUser()
  if (!user || user.role !== 'admin') throw new Error('Unauthorized')

  const payload = await getPayload({ config: await config })
  await payload.update({ collection: 'cities', id: cityId, data: { isBlocked } })
  revalidatePath('/management/blocked-cities')
}
