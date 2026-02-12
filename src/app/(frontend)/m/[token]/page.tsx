import { getPayload } from 'payload'
import config from '@/payload.config'
import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { VerifyForm } from './verify-form'

export const metadata: Metadata = { title: 'אימות זהות' }

export default async function VerifyPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const payload = await getPayload({ config: await config })

  const { docs } = await payload.find({
    collection: 'registrants',
    where: { personalToken: { equals: token } },
    limit: 1,
  })

  const registrant = docs[0]
  if (!registrant) return notFound()

  if (registrant.idVerified) {
    const hasAssignment = await payload.find({
      collection: 'assignments',
      where: {
        registrant: { equals: registrant.id },
        status: { equals: 'active' },
      },
      limit: 1,
    })

    if (hasAssignment.docs.length > 0) {
      redirect(`/m/${token}/dashboard`)
    }

    redirect(`/m/${token}/waiting`)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <VerifyForm token={token} registrantName={`${registrant.firstName} ${registrant.lastName}`} />
    </div>
  )
}
