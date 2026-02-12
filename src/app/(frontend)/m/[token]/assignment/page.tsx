import { redirect } from 'next/navigation'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'שיבוץ' }

export default async function AssignmentPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  redirect(`/m/${token}/assignment/step-1`)
}
