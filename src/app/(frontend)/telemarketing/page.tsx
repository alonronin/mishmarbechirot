import { getNextCard } from './actions'
import { TelemarketingCardView } from './telemarketing-card'

export default async function TelemarketingPage() {
  const { card, stats } = await getNextCard()

  return <TelemarketingCardView initialCard={card} initialStats={stats} />
}
