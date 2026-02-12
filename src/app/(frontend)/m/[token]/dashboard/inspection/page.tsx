import type { Metadata } from 'next'
import { InspectionForm } from './inspection-form'

export const metadata: Metadata = { title: 'רשימת ביקורת' }

export default async function InspectionPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">רשימת ביקורת</h1>
      <InspectionForm token={token} />
    </div>
  )
}
