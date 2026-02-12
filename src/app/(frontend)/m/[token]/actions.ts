'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'
import { createRegistrantSession } from '@/lib/registrant-auth'
import { redirect } from 'next/navigation'

export type VerifyState = {
  success: boolean
  error?: string
}

function isValidIsraeliId(id: string): boolean {
  if (!/^\d{5,9}$/.test(id)) return false
  const padded = id.padStart(9, '0')
  const sum = padded.split('').reduce((acc, digit, i) => {
    let val = Number(digit) * ((i % 2) + 1)
    if (val > 9) val -= 9
    return acc + val
  }, 0)
  return sum % 10 === 0
}

export async function verifyIdentity(
  _prevState: VerifyState,
  formData: FormData,
): Promise<VerifyState> {
  const token = formData.get('token') as string
  const idNumber = formData.get('idNumber') as string

  if (!token || !idNumber) {
    return { success: false, error: 'All fields are required.' }
  }

  if (!isValidIsraeliId(idNumber)) {
    return { success: false, error: 'מספר תעודת זהות לא תקין.' }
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

    if (registrant.idVerified) {
      return { success: false, error: 'Already verified.' }
    }

    // Check if ID number already used by another registrant
    const existing = await payload.find({
      collection: 'registrants',
      where: {
        idNumber: { equals: idNumber.padStart(9, '0') },
        id: { not_equals: registrant.id },
      },
      limit: 1,
    })

    if (existing.docs.length > 0) {
      return { success: false, error: 'מספר תעודת זהות זה כבר רשום במערכת.' }
    }

    await payload.update({
      collection: 'registrants',
      id: registrant.id,
      data: {
        idNumber: idNumber.padStart(9, '0'),
        idVerified: true,
        smsVerified: true,
        status: 'verified',
      },
    })

    await createRegistrantSession(registrant.id)
  } catch {
    return { success: false, error: 'Verification failed. Please try again.' }
  }

  redirect(`/m/${token}/waiting`)
}
