import { getPayload } from 'payload'
import config from '@/payload.config'
import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PreElection } from '@/components/dashboard/pre-election'
import { ActionGrid } from '@/components/dashboard/action-grid'
import { PostElection } from '@/components/dashboard/post-election'
import type { Assignment, PollingStation, City, Party } from '@/payload-types'

export const metadata: Metadata = { title: 'לוח בקרה' }

type PopulatedAssignment = Assignment & {
  pollingStation: PollingStation & { city: City }
  city: City
  party: Party
}

function getMode(electionDate: string | null | undefined): 'pre' | 'election' | 'post' {
  if (!electionDate) return 'pre'
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const election = new Date(electionDate)
  election.setHours(0, 0, 0, 0)

  if (today < election) return 'pre'
  if (today.getTime() === election.getTime()) return 'election'
  return 'post'
}

export default async function DashboardPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const payload = await getPayload({ config: await config })

  const { docs } = await payload.find({
    collection: 'registrants',
    where: { personalToken: { equals: token } },
    limit: 1,
  })

  const registrant = docs[0]
  if (!registrant) return notFound()

  const { docs: assignments } = await payload.find({
    collection: 'assignments',
    where: {
      registrant: { equals: registrant.id },
      status: { equals: 'active' },
    },
    limit: 1,
    depth: 2,
  })

  const assignment = assignments[0] as PopulatedAssignment | undefined

  if (!assignment) {
    redirect(`/m/${token}/waiting`)
  }

  const settings = await payload.findGlobal({ slug: 'election-settings', locale: 'he' })
  const mode = getMode(settings.electionDate)

  // Count unread messages for election day
  const { totalDocs: unreadCount } = await payload.find({
    collection: 'hq-messages',
    where: {
      registrant: { equals: registrant.id },
      direction: { equals: 'to_observer' },
      isRead: { not_equals: true },
    },
    limit: 0,
  })

  const basePath = `/m/${token}/dashboard`

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="text-center">
          <CardTitle>שלום {registrant.firstName}</CardTitle>
        </CardHeader>
      </Card>

      {mode === 'pre' && <PreElection assignment={assignment} settings={settings} />}

      {mode === 'election' && (
        <>
          <PreElection assignment={assignment} settings={settings} />
          <ActionGrid basePath={basePath} unreadCount={unreadCount} />
        </>
      )}

      {mode === 'post' && <PostElection assignment={assignment} token={token} />}
    </div>
  )
}
