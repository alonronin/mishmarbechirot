'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'

export type ProfileState = {
  success: boolean
  error?: string
}

async function requireRegistrant(token: string) {
  if (!token || typeof token !== 'string') {
    return null
  }
  const payload = await getPayload({ config: await config })
  const { docs } = await payload.find({
    collection: 'registrants',
    where: { personalToken: { equals: token } },
    limit: 1,
  })
  return docs[0] ?? null
}

export async function updateProfile(
  _prevState: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const tokenRaw = formData.get('token')
  const firstNameRaw = formData.get('firstName')
  const lastNameRaw = formData.get('lastName')
  const emailRaw = formData.get('email')

  if (
    !tokenRaw ||
    typeof tokenRaw !== 'string' ||
    !firstNameRaw ||
    typeof firstNameRaw !== 'string' ||
    !lastNameRaw ||
    typeof lastNameRaw !== 'string'
  ) {
    return { success: false, error: 'שם פרטי ושם משפחה הם שדות חובה.' }
  }

  const token = tokenRaw.trim()
  const firstName = firstNameRaw.trim()
  const lastName = lastNameRaw.trim()
  const email = emailRaw && typeof emailRaw === 'string' ? emailRaw.trim() : undefined

  if (!firstName || !lastName) {
    return { success: false, error: 'שם פרטי ושם משפחה הם שדות חובה.' }
  }

  try {
    const registrant = await requireRegistrant(token)
    if (!registrant) {
      return { success: false, error: 'לא נמצא משתמש.' }
    }

    const payload = await getPayload({ config: await config })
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
