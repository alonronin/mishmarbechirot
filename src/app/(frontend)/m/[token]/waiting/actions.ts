'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'

export type ProfileState = {
  success: boolean
  error?: string
}

export async function updateProfile(
  _prevState: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const token = formData.get('token') as string
  const firstName = formData.get('firstName') as string
  const lastName = formData.get('lastName') as string
  const email = (formData.get('email') as string) || undefined

  if (!token || !firstName || !lastName) {
    return { success: false, error: 'שם פרטי ושם משפחה הם שדות חובה.' }
  }

  try {
    const payload = await getPayload({ config: await config })

    const { docs } = await payload.find({
      collection: 'registrants',
      where: { personalToken: { equals: token } },
      limit: 1,
    })

    const registrant = docs[0]
    if (!registrant) {
      return { success: false, error: 'Registrant not found.' }
    }

    await payload.update({
      collection: 'registrants',
      id: registrant.id,
      data: {
        firstName,
        lastName,
        email: email || null,
      },
    })

    return { success: true }
  } catch {
    return { success: false, error: 'העדכון נכשל. נסו שוב.' }
  }
}
