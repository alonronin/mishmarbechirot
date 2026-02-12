import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { SignJWT, jwtVerify } from 'jose'

const COOKIE_NAME = 'registrant-token'
const SECRET = new TextEncoder().encode(process.env.PAYLOAD_SECRET || 'fallback-secret')

export async function createRegistrantSession(registrantId: number | string) {
  const token = await new SignJWT({ registrantId: String(registrantId) })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('30d')
    .sign(SECRET)

  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30, // 30 days
    path: '/',
  })

  return token
}

export async function getRegistrant() {
  const cookieStore = await cookies()
  const token = cookieStore.get(COOKIE_NAME)?.value
  if (!token) return null

  try {
    const { payload: jwtPayload } = await jwtVerify(token, SECRET)
    const registrantId = jwtPayload.registrantId as string
    if (!registrantId) return null

    const payload = await getPayload({ config })
    const registrant = await payload.findByID({
      collection: 'registrants',
      id: registrantId,
    })

    return registrant
  } catch {
    return null
  }
}

export async function requireRegistrant() {
  const registrant = await getRegistrant()
  if (!registrant) {
    redirect('/')
  }
  return registrant
}

export async function getRegistrantToken() {
  const cookieStore = await cookies()
  return cookieStore.get(COOKIE_NAME)?.value ?? null
}
