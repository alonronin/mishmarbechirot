import { getPayload } from 'payload'
import config from '@/payload.config'
import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ProfileForm } from './profile-form'

export const metadata: Metadata = { title: 'ממתין לשיבוץ' }

export default async function WaitingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const payload = await getPayload({ config: await config })

  const { docs } = await payload.find({
    collection: 'registrants',
    where: { personalToken: { equals: token } },
    limit: 1,
  })

  const registrant = docs[0]
  if (!registrant) return notFound()

  if (!registrant.idVerified) {
    redirect(`/m/${token}`)
  }

  // Check if has active assignment -> redirect to dashboard
  const { docs: assignments } = await payload.find({
    collection: 'assignments',
    where: {
      registrant: { equals: registrant.id },
      status: { equals: 'active' },
    },
    limit: 1,
  })

  if (assignments.length > 0) {
    redirect(`/m/${token}/dashboard`)
  }

  const settings = await payload.findGlobal({ slug: 'election-settings', locale: 'he' })

  const statusLabels: Record<string, string> = {
    pending_sms: 'ממתין לאימות SMS',
    verified: 'מאומת',
    approved: 'מאושר',
    frozen: 'מוקפא',
    cannot: 'לא יכול',
    review: 'בבדיקה',
  }

  return (
    <div className="mx-auto max-w-lg space-y-6 p-4 py-8">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">שלום {registrant.firstName}</CardTitle>
          <CardDescription>
            סטטוס:{' '}
            <Badge variant="secondary">
              {statusLabels[registrant.status] || registrant.status}
            </Badge>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ProfileForm
            token={token}
            firstName={registrant.firstName}
            lastName={registrant.lastName}
            email={registrant.email || ''}
          />

          {registrant.status === 'approved' && (
            <a
              href={`/m/${token}/assignment`}
              className="block w-full rounded-md bg-primary px-4 py-3 text-center font-medium text-primary-foreground hover:bg-primary/90"
            >
              בחר שיבוץ
            </a>
          )}
        </CardContent>
      </Card>

      {settings.trainingVideos && settings.trainingVideos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>סרטוני הדרכה</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {settings.trainingVideos.map((video) => (
              <a
                key={video.id}
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-md border p-3 hover:bg-muted"
              >
                {video.title}
              </a>
            ))}
          </CardContent>
        </Card>
      )}

      {settings.faqItems && settings.faqItems.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>שאלות נפוצות</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {settings.faqItems.map((item, i) => (
              <div key={item.id}>
                {i > 0 && <Separator className="mb-4" />}
                <p className="font-medium">{item.question}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.answer}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {settings.socialLinks && (
        <Card>
          <CardHeader>
            <CardTitle>עקבו אחרינו</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            {settings.socialLinks.facebook && (
              <a
                href={settings.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md border px-4 py-2 hover:bg-muted"
              >
                Facebook
              </a>
            )}
            {settings.socialLinks.twitter && (
              <a
                href={settings.socialLinks.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md border px-4 py-2 hover:bg-muted"
              >
                Twitter
              </a>
            )}
            {settings.socialLinks.telegram && (
              <a
                href={settings.socialLinks.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md border px-4 py-2 hover:bg-muted"
              >
                Telegram
              </a>
            )}
            {settings.socialLinks.whatsapp && (
              <a
                href={settings.socialLinks.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md border px-4 py-2 hover:bg-muted"
              >
                WhatsApp
              </a>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
