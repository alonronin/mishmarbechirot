import type { Metadata } from 'next'
import { getNextCard } from './actions'
import { TelemarketingCardView } from './telemarketing-card'

export const metadata: Metadata = { title: 'טלמרקטינג' }

export default async function TelemarketingPage() {
  const { card, stats } = await getNextCard()

  return <TelemarketingCardView initialCard={card} initialStats={stats} />
}
