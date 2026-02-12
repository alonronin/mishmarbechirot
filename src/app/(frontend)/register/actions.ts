'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'
import { nanoid } from 'nanoid'
import { sendVerificationSMS } from '@/lib/sms'

export type RegisterState = {
  success: boolean
  error?: string
  personalToken?: string
}

export async function createRegistrant(
  _prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const firstNameRaw = formData.get('firstName')
  const lastNameRaw = formData.get('lastName')
  const birthYearRaw = formData.get('birthYear')
  const phoneRaw = formData.get('phone')
  const emailRaw = formData.get('email')
  const residenceCityRaw = formData.get('residenceCity')

  if (
    !firstNameRaw ||
    typeof firstNameRaw !== 'string' ||
    !lastNameRaw ||
    typeof lastNameRaw !== 'string' ||
    !birthYearRaw ||
    typeof birthYearRaw !== 'string' ||
    !phoneRaw ||
    typeof phoneRaw !== 'string'
  ) {
    return { success: false, error: 'All required fields must be filled.' }
  }

  const firstName = firstNameRaw.trim()
  const lastName = lastNameRaw.trim()
  const birthYear = Number(birthYearRaw)
  const phone = phoneRaw.trim()
  const email = emailRaw && typeof emailRaw === 'string' ? emailRaw.trim() : undefined
  const residenceCity =
    residenceCityRaw && typeof residenceCityRaw === 'string' ? residenceCityRaw.trim() : undefined

  if (!firstName || !lastName || !birthYear || !phone) {
    return { success: false, error: 'All required fields must be filled.' }
  }

  // Basic Hebrew name validation
  const hebrewPattern = /^[\u0590-\u05FF\s'-]+$/
  if (!hebrewPattern.test(firstName) || !hebrewPattern.test(lastName)) {
    return { success: false, error: 'Names must be in Hebrew.' }
  }

  if (birthYear < 1905 || birthYear > 2008) {
    return { success: false, error: 'Invalid birth year.' }
  }

  const personalToken = nanoid(21)

  try {
    const payload = await getPayload({ config: await config })

    // Check for existing registrant with same phone
    const existing = await payload.find({
      collection: 'registrants',
      where: { phone: { equals: phone } },
      limit: 1,
    })

    if (existing.docs.length > 0) {
      return { success: false, error: 'This phone number is already registered.' }
    }

    const registrant = await payload.create({
      collection: 'registrants',
      data: {
        firstName,
        lastName,
        birthYear,
        phone,
        email,
        residenceCity: residenceCity || undefined,
        personalToken,
        status: 'pending_sms',
        idNumber: '', // Will be set during verification
      },
    })

    await sendVerificationSMS(phone, personalToken, String(registrant.id))

    return { success: true, personalToken }
  } catch {
    return { success: false, error: 'Registration failed. Please try again.' }
  }
}
