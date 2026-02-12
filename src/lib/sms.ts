import { getPayload } from 'payload'
import config from '@payload-config'

export interface SMSProvider {
  send(phone: string, content: string): Promise<{ messageId: string }>
}

const mockProvider: SMSProvider = {
  async send(phone, content) {
    const messageId = `mock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    console.log(`[SMS Mock] To: ${phone} | ID: ${messageId}`)
    console.log(`[SMS Mock] Content: ${content}`)
    return { messageId }
  },
}

async function logSMS(params: {
  phone: string
  registrantId?: string
  type: 'verification' | 'assignment' | 'hq_reply' | 'general'
  content: string
  status: 'sent' | 'failed' | 'pending'
  providerMessageId?: string
}) {
  const payload = await getPayload({ config })
  await payload.create({
    collection: 'sms-log',
    data: {
      phone: params.phone,
      registrant: params.registrantId || undefined,
      type: params.type,
      content: params.content,
      status: params.status,
      providerMessageId: params.providerMessageId,
    },
  })
}

function getProvider(): SMSProvider {
  return mockProvider
}

export async function sendVerificationSMS(phone: string, token: string, registrantId?: string) {
  const content = `Your verification link: ${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/m/${token}`
  const provider = getProvider()
  try {
    const { messageId } = await provider.send(phone, content)
    await logSMS({
      phone,
      registrantId,
      type: 'verification',
      content,
      status: 'sent',
      providerMessageId: messageId,
    })
  } catch {
    await logSMS({ phone, registrantId, type: 'verification', content, status: 'failed' })
  }
}

export async function sendAssignmentSMS(phone: string, message: string, registrantId?: string) {
  const provider = getProvider()
  try {
    const { messageId } = await provider.send(phone, message)
    await logSMS({
      phone,
      registrantId,
      type: 'assignment',
      content: message,
      status: 'sent',
      providerMessageId: messageId,
    })
  } catch {
    await logSMS({ phone, registrantId, type: 'assignment', content: message, status: 'failed' })
  }
}

export async function sendTelemarketingSMS(phone: string, message: string, registrantId?: string) {
  const provider = getProvider()
  try {
    const { messageId } = await provider.send(phone, message)
    await logSMS({
      phone,
      registrantId,
      type: 'general',
      content: message,
      status: 'sent',
      providerMessageId: messageId,
    })
    return { success: true, messageId }
  } catch {
    await logSMS({ phone, registrantId, type: 'general', content: message, status: 'failed' })
    return { success: false }
  }
}

export async function sendHQReplySMS(phone: string, message: string, registrantId?: string) {
  const provider = getProvider()
  try {
    const { messageId } = await provider.send(phone, message)
    await logSMS({
      phone,
      registrantId,
      type: 'hq_reply',
      content: message,
      status: 'sent',
      providerMessageId: messageId,
    })
  } catch {
    await logSMS({ phone, registrantId, type: 'hq_reply', content: message, status: 'failed' })
  }
}
