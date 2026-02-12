'use server'

import { getPayload } from 'payload'
import config from '@/payload.config'
import { revalidatePath } from 'next/cache'
import { getCurrentUser } from '@/app/(frontend)/login/actions'
import { sendHQReplySMS } from '@/lib/sms'
import type { Report, Registrant } from '@/payload-types'

async function requireHQUser() {
  const user = await getCurrentUser()
  if (!user || !['admin', 'hq_operator'].includes(user.role)) {
    throw new Error('Unauthorized')
  }
  return user
}

export async function updateReportStatus(reportId: string, status: Report['status']) {
  await requireHQUser()
  const payload = await getPayload({ config: await config })
  await payload.update({
    collection: 'reports',
    id: reportId,
    data: { status },
  })
  revalidatePath('/hq/reports')
}

export async function addReportTags(reportId: string, tags: NonNullable<Report['tags']>) {
  await requireHQUser()
  const payload = await getPayload({ config: await config })
  await payload.update({
    collection: 'reports',
    id: reportId,
    data: { tags },
  })
  revalidatePath('/hq/reports')
}

export async function sendReplyToObserver(reportId: string, content: string) {
  const user = await requireHQUser()
  const payload = await getPayload({ config: await config })

  const report = await payload.findByID({
    collection: 'reports',
    id: reportId,
    depth: 1,
  })

  const registrant = report.registrant as Registrant

  await payload.create({
    collection: 'hq-messages',
    data: {
      registrant: registrant.id,
      assignment: typeof report.assignment === 'string' ? report.assignment : report.assignment?.id,
      direction: 'to_observer',
      content,
      sentBy: user.id,
      smsSent: true,
    },
  })

  if (registrant.phone) {
    await sendHQReplySMS(registrant.phone, content, registrant.id)
  }

  revalidatePath('/hq/reports')
}

export async function forwardToRegional(reportId: string) {
  await requireHQUser()
  const payload = await getPayload({ config: await config })
  await payload.update({
    collection: 'reports',
    id: reportId,
    data: { forwardedToRegional: true },
  })
  revalidatePath('/hq/reports')
  revalidatePath('/regional/reports')
}
