import type { Metadata } from 'next'
import { ResultsForm } from './results-form'

export const metadata: Metadata = { title: 'הזנת תוצאות' }

export default async function ResultsPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">הזנת תוצאות</h1>
      <ResultsForm token={token} />
    </div>
  )
}
