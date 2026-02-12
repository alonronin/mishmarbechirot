import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Assignment, PollingStation, City, Party, ElectionSetting } from '@/payload-types'

const shiftLabels: Record<string, string> = {
  morning: 'בוקר',
  evening: 'ערב',
  counting: 'ספירה',
  double: 'כפולה',
}

export function PreElection({
  assignment,
  settings,
}: {
  assignment: Assignment & {
    pollingStation: PollingStation & { city: City }
    city: City
    party: Party
  }
  settings: ElectionSetting
}) {
  const station = assignment.pollingStation as PollingStation
  const city = assignment.city as City
  const party = assignment.party as Party

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>פרטי שיבוץ</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between">
            <span className="text-muted-foreground">משמרת</span>
            <Badge>{shiftLabels[assignment.shift] || assignment.shift}</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">עיר</span>
            <span className="font-medium">{city.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">קלפי</span>
            <span className="font-medium">{station.stationNumber}</span>
          </div>
          {station.address && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">כתובת</span>
              <span className="text-sm">{station.address}</span>
            </div>
          )}
          {station.locationName && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">מיקום</span>
              <span className="text-sm">{station.locationName}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">מפלגה</span>
            <span className="font-medium">
              {party.name} ({party.letter})
            </span>
          </div>
        </CardContent>
      </Card>

      {settings.electionDate && (
        <Card>
          <CardHeader>
            <CardTitle>מידע חשוב</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm">
              <strong>תאריך הבחירות:</strong>{' '}
              {new Date(settings.electionDate).toLocaleDateString('he-IL')}
            </p>
            {assignment.shift === 'morning' && (
              <p className="text-sm">
                יש להגיע לקלפי בשעה {settings.shiftTimes?.morningStart || '06:30'}
              </p>
            )}
            {assignment.shift === 'evening' && (
              <p className="text-sm">
                יש להגיע לקלפי בשעה {settings.shiftTimes?.eveningStart || '14:00'}
              </p>
            )}
            {assignment.shift === 'double' && (
              <p className="text-sm">
                יש להגיע לקלפי בשעה {settings.shiftTimes?.morningStart || '06:30'}
              </p>
            )}
            {assignment.shift === 'counting' && (
              <p className="text-sm">
                יש להגיע לקלפי בשעה {settings.shiftTimes?.countingStart || '22:00'}
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
