import type { Metadata } from 'next'
import { ReportForm } from './report-form'

export const metadata: Metadata = { title: 'דיווח למטה' }

export default async function ReportPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">דיווח למטה</h1>
      <ReportForm token={token} />
    </div>
  )
}
