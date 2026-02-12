'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'
import { redirect } from 'next/navigation'

export type ReportState = {
  success: boolean
  error?: string
}

export type MessageState = {
  success: boolean
  error?: string
}

export type ResultsState = {
  success: boolean
  error?: string
}

export type InspectionState = {
  success: boolean
  error?: string
}

function getStringField(formData: FormData, name: string): string | null {
  const value = formData.get(name)
  if (!value || typeof value !== 'string') return null
  return value.trim() || null
}

async function getRegistrantAndAssignment(token: string) {
  const payload = await getPayload({ config: await config })

  const { docs } = await payload.find({
    collection: 'registrants',
    where: { personalToken: { equals: token } },
    limit: 1,
  })

  const registrant = docs[0]
  if (!registrant) return { registrant: null, assignment: null, payload }

  const { docs: assignments } = await payload.find({
    collection: 'assignments',
    where: {
      registrant: { equals: registrant.id },
      status: { equals: 'active' },
    },
    limit: 1,
    depth: 1,
  })

  return { registrant, assignment: assignments[0] || null, payload }
}

export async function submitReport(
  _prevState: ReportState,
  formData: FormData,
): Promise<ReportState> {
  const token = getStringField(formData, 'token')
  const type = getStringField(formData, 'type')
  const urgency = getStringField(formData, 'urgency')
  const title = getStringField(formData, 'title')
  const description = getStringField(formData, 'description')

  if (!token) {
    return { success: false, error: 'חסר טוקן.' }
  }

  if (!type || !title) {
    return { success: false, error: 'יש למלא את כל השדות הנדרשים.' }
  }

  try {
    const { registrant, assignment, payload } = await getRegistrantAndAssignment(token)
    if (!registrant || !assignment) {
      return { success: false, error: 'משתמש או שיבוץ לא נמצא.' }
    }

    const pollingStation =
      typeof assignment.pollingStation === 'string'
        ? assignment.pollingStation
        : assignment.pollingStation.id

    await payload.create({
      collection: 'reports',
      data: {
        assignment: assignment.id,
        registrant: registrant.id,
        pollingStation,
        type: type as 'report_to_hq',
        urgency: (urgency as 'blue' | 'yellow' | 'red') || undefined,
        title,
        description: description || undefined,
        status: 'new',
      },
    })

    return { success: true }
  } catch {
    return { success: false, error: 'שליחת הדיווח נכשלה.' }
  }
}

export async function sendMessage(
  _prevState: MessageState,
  formData: FormData,
): Promise<MessageState> {
  const token = getStringField(formData, 'token')
  const content = getStringField(formData, 'content')

  if (!token) {
    return { success: false, error: 'חסר טוקן.' }
  }

  if (!content) {
    return { success: false, error: 'יש להזין תוכן להודעה.' }
  }

  try {
    const { registrant, assignment, payload } = await getRegistrantAndAssignment(token)
    if (!registrant) {
      return { success: false, error: 'משתמש לא נמצא.' }
    }

    await payload.create({
      collection: 'hq-messages',
      data: {
        registrant: registrant.id,
        assignment: assignment?.id || undefined,
        direction: 'from_observer',
        content,
      },
    })

    return { success: true }
  } catch {
    return { success: false, error: 'שליחת ההודעה נכשלה.' }
  }
}

export async function submitResults(
  _prevState: ResultsState,
  formData: FormData,
): Promise<ResultsState> {
  const token = getStringField(formData, 'token')
  const resultsJson = getStringField(formData, 'results')

  if (!token) {
    return { success: false, error: 'חסר טוקן.' }
  }

  if (!resultsJson) {
    return { success: false, error: 'יש להזין תוצאות.' }
  }

  try {
    const { registrant, assignment, payload } = await getRegistrantAndAssignment(token)
    if (!registrant || !assignment) {
      return { success: false, error: 'משתמש או שיבוץ לא נמצא.' }
    }

    const pollingStation =
      typeof assignment.pollingStation === 'string'
        ? assignment.pollingStation
        : assignment.pollingStation.id

    let resultsData: Record<string, unknown>
    try {
      resultsData = JSON.parse(resultsJson) as Record<string, unknown>
    } catch {
      return { success: false, error: 'נתונים לא תקינים.' }
    }

    await payload.create({
      collection: 'reports',
      data: {
        assignment: assignment.id,
        registrant: registrant.id,
        pollingStation,
        type: 'results_entry',
        status: 'new',
        resultsData,
      },
    })

    return { success: true }
  } catch {
    return { success: false, error: 'שליחת התוצאות נכשלה.' }
  }
}

export async function submitInspection(
  _prevState: InspectionState,
  formData: FormData,
): Promise<InspectionState> {
  const token = getStringField(formData, 'token')
  const inspectionJson = getStringField(formData, 'inspection')

  if (!token) {
    return { success: false, error: 'חסר טוקן.' }
  }

  if (!inspectionJson) {
    return { success: false, error: 'יש למלא את רשימת הביקורת.' }
  }

  try {
    const { registrant, assignment, payload } = await getRegistrantAndAssignment(token)
    if (!registrant || !assignment) {
      return { success: false, error: 'משתמש או שיבוץ לא נמצא.' }
    }

    const pollingStation =
      typeof assignment.pollingStation === 'string'
        ? assignment.pollingStation
        : assignment.pollingStation.id

    let inspectionData: Record<string, unknown>
    try {
      inspectionData = JSON.parse(inspectionJson) as Record<string, unknown>
    } catch {
      return { success: false, error: 'נתונים לא תקינים.' }
    }

    await payload.create({
      collection: 'reports',
      data: {
        assignment: assignment.id,
        registrant: registrant.id,
        pollingStation,
        type: 'inspection',
        status: 'new',
        inspectionData,
      },
    })
  } catch {
    return { success: false, error: 'שליחת הביקורת נכשלה.' }
  }

  redirect(`/m/${token}/dashboard`)
}
