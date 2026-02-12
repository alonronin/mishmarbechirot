import { getPayload } from 'payload'
import config from '@/payload.config'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MessageReply } from './message-reply'

export const metadata: Metadata = { title: 'הודעות' }

export default async function MessagesPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const payload = await getPayload({ config: await config })

  const { docs } = await payload.find({
    collection: 'registrants',
    where: { personalToken: { equals: token } },
    limit: 1,
  })

  const registrant = docs[0]
  if (!registrant) return notFound()

  const { docs: messages } = await payload.find({
    collection: 'hq-messages',
    where: { registrant: { equals: registrant.id } },
    sort: '-createdAt',
    limit: 50,
  })

  // Mark unread incoming messages as read
  const unreadIds = messages
    .filter((m) => m.direction === 'to_observer' && !m.isRead)
    .map((m) => m.id)

  if (unreadIds.length > 0) {
    await Promise.all(
      unreadIds.map((id) =>
        payload.update({
          collection: 'hq-messages',
          id,
          data: { isRead: true },
        }),
      ),
    )
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">הודעות</h1>

      <MessageReply token={token} />

      {messages.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-muted-foreground">
            אין הודעות עדיין.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {messages.map((msg) => (
            <Card key={msg.id}>
              <CardContent className="p-3">
                <div className="mb-1 flex items-center justify-between">
                  <Badge variant={msg.direction === 'to_observer' ? 'default' : 'outline'}>
                    {msg.direction === 'to_observer' ? 'מהמטה' : 'שלי'}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {new Date(msg.createdAt).toLocaleString('he-IL')}
                  </span>
                </div>
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                {msg.choices && msg.choices.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {msg.choices.map((choice) => (
                      <Badge key={choice.id} variant="secondary">
                        {choice.label}
                      </Badge>
                    ))}
                  </div>
                )}
                {msg.answer && (
                  <p className="mt-1 text-xs text-muted-foreground">תשובה: {msg.answer}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <a
        href={`/m/${token}/dashboard`}
        className="block text-center text-sm text-muted-foreground hover:underline"
      >
        חזור ללוח הבקרה
      </a>
    </div>
  )
}
