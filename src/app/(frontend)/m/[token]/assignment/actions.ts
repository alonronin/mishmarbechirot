'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'
import { redirect } from 'next/navigation'

export type WizardState = {
  success: boolean
  error?: string
}

async function getRegistrantByToken(token: string) {
  const payload = await getPayload({ config: await config })
  const { docs } = await payload.find({
    collection: 'registrants',
    where: { personalToken: { equals: token } },
    limit: 1,
  })
  return { registrant: docs[0], payload }
}

export async function saveShift(_prevState: WizardState, formData: FormData): Promise<WizardState> {
  const token = formData.get('token') as string
  const shift = formData.get('shift') as string

  if (!shift) {
    return { success: false, error: 'יש לבחור משמרת.' }
  }

  const validShifts = ['morning', 'evening', 'counting', 'double']
  if (!validShifts.includes(shift)) {
    return { success: false, error: 'משמרת לא תקינה.' }
  }

  redirect(`/m/${token}/assignment/step-2?shift=${shift}`)
}

export async function saveCity(_prevState: WizardState, formData: FormData): Promise<WizardState> {
  const token = formData.get('token') as string
  const shift = formData.get('shift') as string
  const city = formData.get('city') as string

  if (!city) {
    return { success: false, error: 'יש לבחור עיר.' }
  }

  redirect(`/m/${token}/assignment/step-3?shift=${shift}&city=${city}`)
}

export async function saveStation(
  _prevState: WizardState,
  formData: FormData,
): Promise<WizardState> {
  const token = formData.get('token') as string
  const shift = formData.get('shift') as string
  const city = formData.get('city') as string
  const station = formData.get('station') as string

  if (!station) {
    return { success: false, error: 'יש לבחור קלפי.' }
  }

  redirect(`/m/${token}/assignment/step-4?shift=${shift}&city=${city}&station=${station}`)
}

export async function saveParty(_prevState: WizardState, formData: FormData): Promise<WizardState> {
  const token = formData.get('token') as string
  const shift = formData.get('shift') as string
  const city = formData.get('city') as string
  const station = formData.get('station') as string
  const party = formData.get('party') as string

  if (!party) {
    return { success: false, error: 'יש לבחור מפלגה.' }
  }

  redirect(
    `/m/${token}/assignment/step-5?shift=${shift}&city=${city}&station=${station}&party=${party}`,
  )
}

export async function createAssignment(
  _prevState: WizardState,
  formData: FormData,
): Promise<WizardState> {
  const token = formData.get('token') as string
  const shift = formData.get('shift') as string
  const city = formData.get('city') as string
  const station = formData.get('station') as string
  const party = formData.get('party') as string
  const ageConfirmed = formData.get('ageConfirmed') === 'on'

  if (!ageConfirmed) {
    return { success: false, error: 'יש לאשר שגילך מעל 17.' }
  }

  if (!shift || !city || !station || !party) {
    return { success: false, error: 'חסרים פרטים. חזור לתחילת התהליך.' }
  }

  try {
    const { registrant, payload } = await getRegistrantByToken(token)
    if (!registrant) {
      return { success: false, error: 'משתמש לא נמצא.' }
    }

    // Check for existing active assignment
    const existing = await payload.find({
      collection: 'assignments',
      where: {
        registrant: { equals: registrant.id },
        status: { equals: 'active' },
      },
      limit: 1,
    })

    if (existing.docs.length > 0) {
      return { success: false, error: 'כבר יש לך שיבוץ פעיל.' }
    }

    await payload.create({
      collection: 'assignments',
      data: {
        registrant: registrant.id,
        pollingStation: station,
        city,
        shift: shift as 'morning' | 'evening' | 'counting' | 'double',
        party,
        status: 'active',
        ageConfirmed: true,
      },
    })
  } catch {
    return { success: false, error: 'יצירת השיבוץ נכשלה. נסו שוב.' }
  }

  redirect(
    `/m/${token}/assignment/confirmation?shift=${shift}&city=${city}&station=${station}&party=${party}`,
  )
}
