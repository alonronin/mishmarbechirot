import { headers as getHeaders } from 'next/headers.js'
import Link from 'next/link'
import { getPayload } from 'payload'
import type { Metadata } from 'next'
import {
  Shield,
  Radio,
  MapPin,
  FileCheck,
  Phone,
  Settings,
  LogOut,
  LogIn,
  UserPlus,
  ClipboardList,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import config from '@/payload.config'
import { logout } from './login/actions'
import type { User } from '@/payload-types'

export const metadata: Metadata = { title: 'דף הבית' }

const ROLE_LABELS: Record<User['role'], string> = {
  admin: 'מנהל מערכת',
  hq_operator: 'מוקדן מטה',
  regional_observer: 'משקיף אזורי',
  protocol_reviewer: 'סוקר פרוטוקולים',
  telemarketer: 'טלמרקטר',
}

type QuickLink = {
  href: string
  label: string
  description: string
  icon: React.ReactNode
  roles: User['role'][]
}

const QUICK_LINKS: QuickLink[] = [
  {
    href: '/hq',
    label: 'חדר מלחמה',
    description: 'ניהול דיווחים והתראות בזמן אמת',
    icon: <Radio className="size-5" />,
    roles: ['admin', 'hq_operator'],
  },
  {
    href: '/management',
    label: 'ניהול',
    description: 'נרשמים, ערים, שיבוצים והגדרות',
    icon: <Settings className="size-5" />,
    roles: ['admin'],
  },
  {
    href: '/regional',
    label: 'לוח אזורי',
    description: 'דיווחים ומשקיפים לפי אזור',
    icon: <MapPin className="size-5" />,
    roles: ['admin', 'regional_observer'],
  },
  {
    href: '/protocols-management',
    label: 'ניהול פרוטוקולים',
    description: 'הקצאת סוקרים ומעקב סריקות',
    icon: <ClipboardList className="size-5" />,
    roles: ['admin'],
  },
  {
    href: '/protocols',
    label: 'סקירת פרוטוקולים',
    description: 'אימות תוצאות וסימון חריגות',
    icon: <FileCheck className="size-5" />,
    roles: ['admin', 'protocol_reviewer'],
  },
  {
    href: '/telemarketing',
    label: 'טלמרקטינג',
    description: 'התקשרות לנרשמים וניהול שיחות',
    icon: <Phone className="size-5" />,
    roles: ['admin', 'telemarketer'],
  },
  {
    href: '/admin',
    label: 'פאנל ניהול',
    description: 'ממשק Payload CMS',
    icon: <Shield className="size-5" />,
    roles: ['admin'],
  },
]

const SEED_CREDENTIALS = [
  { email: 'admin@mishmar.dev', password: 'Admin123!', role: 'admin', name: 'אלון כהן' },
  { email: 'hq1@mishmar.dev', password: 'Hq12345!', role: 'hq_operator', name: 'מיכל לוי' },
  { email: 'hq2@mishmar.dev', password: 'Hq12345!', role: 'hq_operator', name: 'דוד ישראלי' },
  {
    email: 'regional1@mishmar.dev',
    password: 'Reg12345!',
    role: 'regional_observer',
    name: 'שרה אברהם',
  },
  {
    email: 'regional2@mishmar.dev',
    password: 'Reg12345!',
    role: 'regional_observer',
    name: 'מוחמד חסן',
  },
  {
    email: 'reviewer1@mishmar.dev',
    password: 'Rev12345!',
    role: 'protocol_reviewer',
    name: 'יעל ברון',
  },
  {
    email: 'reviewer2@mishmar.dev',
    password: 'Rev12345!',
    role: 'protocol_reviewer',
    name: 'נטלי פרידמן',
  },
  {
    email: 'telemarketer1@mishmar.dev',
    password: 'Tel12345!',
    role: 'telemarketer',
    name: 'אור גולן',
  },
  {
    email: 'telemarketer2@mishmar.dev',
    password: 'Tel12345!',
    role: 'telemarketer',
    name: 'ליאת שמעון',
  },
]

const SYSTEM_ENTITIES = [
  { name: 'users', label: 'משתמשים', description: 'מפעילי מערכת לפי תפקיד' },
  { name: 'regional-committees', label: 'ועדות אזוריות', description: '5 אזורי פיקוח' },
  { name: 'cities', label: 'ערים', description: '18 ערים עם דרגות חשיבות' },
  { name: 'polling-stations', label: 'קלפיות', description: '35 קלפיות עם נתוני מיקום' },
  { name: 'parties', label: 'מפלגות', description: '8 מפלגות (4 משתפות פעולה)' },
  { name: 'registrants', label: 'נרשמים', description: '20 מתנדבים בסטטוסים שונים' },
  { name: 'assignments', label: 'שיבוצים', description: '12 שיבוצים לקלפיות' },
  { name: 'reports', label: 'דיווחים', description: '18 דיווחים ממשקיפים' },
  { name: 'hq-messages', label: 'הודעות מטה', description: '10 הודעות דו-כיווניות' },
  { name: 'protocols', label: 'פרוטוקולים', description: '8 פרוטוקולי ספירה' },
  { name: 'telemarketing-cards', label: 'כרטיסי טלמרקטינג', description: '8 כרטיסי התקשרות' },
  { name: 'sms-log', label: 'יומן SMS', description: '15 הודעות SMS' },
]

export default async function HomePage() {
  const headers = await getHeaders()
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })
  const { user } = await payload.auth({ headers })

  return (
    <div className="min-h-screen bg-background">
      <div className="absolute top-4 end-4 z-10">
        <ThemeToggle />
      </div>

      <div className="mx-auto max-w-4xl px-4 py-12 space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold tracking-tight">משמר בחירות</h1>
          <p className="text-lg text-muted-foreground">מערכת ניהול משקיפים אזרחיים לבחירות</p>
        </div>

        {!user ? (
          /* ---- Unauthenticated ---- */
          <Card className="mx-auto max-w-md">
            <CardHeader className="text-center">
              <CardTitle>ברוכים הבאים</CardTitle>
              <CardDescription>התחברו כדי לגשת למערכת</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Button asChild>
                <Link href="/login">
                  <LogIn className="size-4" />
                  התחברות
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/register">
                  <UserPlus className="size-4" />
                  הרשמה
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          /* ---- Authenticated ---- */
          <>
            {/* Greeting */}
            <Card>
              <CardContent className="flex items-center justify-between pt-6">
                <div className="flex items-center gap-3">
                  <span className="text-xl font-semibold">שלום, {user.firstName}</span>
                  <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
                </div>
                <form action={logout}>
                  <Button variant="ghost" size="sm">
                    <LogOut className="size-4" />
                    התנתקות
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Quick Links */}
            <section className="space-y-4">
              <h2 className="text-xl font-semibold">גישה מהירה</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {QUICK_LINKS.filter((link) => link.roles.includes(user.role)).map((link) => (
                  <Link key={link.href} href={link.href}>
                    <Card className="h-full hover:bg-muted/50 transition-colors cursor-pointer">
                      <CardContent className="flex items-start gap-3 pt-6">
                        <div className="mt-0.5 text-muted-foreground">{link.icon}</div>
                        <div>
                          <p className="font-medium">{link.label}</p>
                          <p className="text-sm text-muted-foreground">{link.description}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>

            <Separator />

            {/* System Overview */}
            <section className="space-y-4">
              <h2 className="text-xl font-semibold">סקירת מערכת</h2>

              {/* Entities */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">ישויות מערכת</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {SYSTEM_ENTITIES.map((entity) => (
                      <div key={entity.name} className="flex items-baseline gap-2 text-sm">
                        <span className="font-medium font-mono text-xs text-muted-foreground">
                          {entity.name}
                        </span>
                        <span>{entity.label}</span>
                        <span className="text-muted-foreground">— {entity.description}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Seed Credentials */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">משתמשי Seed</CardTitle>
                  <CardDescription>פרטי התחברות לסביבת פיתוח</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b text-muted-foreground">
                          <th className="text-start pb-2 font-medium">שם</th>
                          <th className="text-start pb-2 font-medium">אימייל</th>
                          <th className="text-start pb-2 font-medium">סיסמה</th>
                          <th className="text-start pb-2 font-medium">תפקיד</th>
                        </tr>
                      </thead>
                      <tbody>
                        {SEED_CREDENTIALS.map((cred) => (
                          <tr key={cred.email} className="border-b last:border-0">
                            <td className="py-1.5">{cred.name}</td>
                            <td className="py-1.5 font-mono text-xs">{cred.email}</td>
                            <td className="py-1.5 font-mono text-xs">{cred.password}</td>
                            <td className="py-1.5">
                              <Badge variant="outline" className="text-xs">
                                {ROLE_LABELS[cred.role as User['role']]}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Routes Reference */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">ניווט מערכת</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1 text-sm">
                    {QUICK_LINKS.map((link) => (
                      <div key={link.href} className="flex items-center gap-2">
                        <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{link.href}</code>
                        <span>{link.label}</span>
                        <span className="text-muted-foreground">
                          ({link.roles.map((r) => ROLE_LABELS[r]).join(', ')})
                        </span>
                      </div>
                    ))}
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-muted px-1.5 py-0.5 rounded">/m/[token]</code>
                      <span>ממשק משקיף</span>
                      <span className="text-muted-foreground">(נרשמים מאושרים)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-muted px-1.5 py-0.5 rounded">/login</code>
                      <span>התחברות</span>
                      <span className="text-muted-foreground">(ציבורי)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-muted px-1.5 py-0.5 rounded">/register</code>
                      <span>הרשמת מתנדב</span>
                      <span className="text-muted-foreground">(ציבורי)</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
