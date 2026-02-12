import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Assignment, PollingStation, City, Party } from '@/payload-types'

export function PostElection({
  assignment,
  token,
}: {
  assignment: Assignment & {
    pollingStation: PollingStation
    city: City
    party: Party
  }
  token: string
}) {
  const station = assignment.pollingStation as PollingStation
  const city = assignment.city as City
  const party = assignment.party as Party

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">תודה על השירות!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-muted p-4 text-center">
            <p className="text-lg font-medium">תעודת הוקרה</p>
            <p className="mt-2 text-sm text-muted-foreground">
              משקיף/ה בקלפי {station.stationNumber}, {city.name}
            </p>
            <p className="text-sm text-muted-foreground">מטעם {party.name}</p>
          </div>

          <div className="flex flex-col gap-2">
            <a
              href={`/m/${token}/dashboard/results`}
              className="block rounded-md border px-4 py-2 text-center hover:bg-muted"
            >
              צפה בתוצאות
            </a>
            <a
              href={`/m/${token}/dashboard/messages`}
              className="block rounded-md border px-4 py-2 text-center hover:bg-muted"
            >
              הודעות
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
