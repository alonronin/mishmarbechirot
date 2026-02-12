// @ts-nocheck — seed script, runtime-only
import { config as dotenvConfig } from 'dotenv'
dotenvConfig({ path: '.env.local' })

const { getPayload } = await import('payload')
const { default: config } = await import('./payload.config')
const { nanoid } = await import('nanoid')

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function generateIsraeliId(index: number): string {
  const base = String(200000000 + index * 7919).slice(0, 8) // 8 unique digits
  let sum = 0
  for (let i = 0; i < 8; i++) {
    let digit = Number(base[i]) * ((i % 2) + 1)
    if (digit > 9) digit -= 9
    sum += digit
  }
  const remainder = sum % 10
  const checkDigit = remainder === 0 ? 0 : 10 - remainder
  return base + String(checkDigit)
}

const PHONE_PREFIXES = ['050', '052', '053', '054', '058']
function generatePhone(index: number): string {
  const prefix = PHONE_PREFIXES[index % PHONE_PREFIXES.length]
  const suffix = String(1000000 + index * 137).slice(0, 7)
  return prefix + suffix
}

function hoursAgo(h: number): string {
  return new Date(Date.now() - h * 3600_000).toISOString()
}

type LocalizedText = { he: string; ar: string; ru: string; en: string }

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const regionalCommitteesData: { name: LocalizedText; code: string }[] = [
  {
    name: {
      he: 'ועדה אזורית צפון',
      ar: 'لجنة إقليمية شمال',
      ru: 'Северный комитет',
      en: 'Northern Committee',
    },
    code: 'NORTH',
  },
  {
    name: {
      he: 'ועדה אזורית מרכז',
      ar: 'لجنة إقليمية وسط',
      ru: 'Центральный комитет',
      en: 'Central Committee',
    },
    code: 'CENTER',
  },
  {
    name: {
      he: 'ועדה אזורית דרום',
      ar: 'لجنة إقليمية جنوب',
      ru: 'Южный комитет',
      en: 'Southern Committee',
    },
    code: 'SOUTH',
  },
  {
    name: {
      he: 'ועדה אזורית ירושלים',
      ar: 'لجنة إقليمية القدس',
      ru: 'Иерусалимский комитет',
      en: 'Jerusalem Committee',
    },
    code: 'JERU',
  },
  {
    name: {
      he: 'ועדה אזורית שרון',
      ar: 'لجنة إقليمية شارون',
      ru: 'Комитет Шарон',
      en: 'Sharon Committee',
    },
    code: 'SHARON',
  },
]

const citiesData: {
  name: LocalizedText
  code: string
  lat: number
  lng: number
  committee: string
  importance: 'critical' | 'high' | 'medium' | 'low'
  isBlocked?: boolean
}[] = [
  {
    name: { he: 'תל אביב-יפו', ar: 'تل أبيب-يافا', ru: 'Тель-Авив-Яффо', en: 'Tel Aviv-Yafo' },
    code: 'TLV',
    lat: 32.0853,
    lng: 34.7818,
    committee: 'CENTER',
    importance: 'critical',
  },
  {
    name: { he: 'ירושלים', ar: 'القدس', ru: 'Иерусалим', en: 'Jerusalem' },
    code: 'JLM',
    lat: 31.7683,
    lng: 35.2137,
    committee: 'JERU',
    importance: 'critical',
  },
  {
    name: { he: 'חיפה', ar: 'حيفا', ru: 'Хайфа', en: 'Haifa' },
    code: 'HFA',
    lat: 32.794,
    lng: 34.9896,
    committee: 'NORTH',
    importance: 'critical',
  },
  {
    name: { he: 'באר שבע', ar: 'بئر السبع', ru: 'Беэр-Шева', en: 'Beer Sheva' },
    code: 'BSV',
    lat: 31.253,
    lng: 34.7915,
    committee: 'SOUTH',
    importance: 'high',
  },
  {
    name: { he: 'נתניה', ar: 'نتانيا', ru: 'Нетания', en: 'Netanya' },
    code: 'NTN',
    lat: 32.3215,
    lng: 34.8532,
    committee: 'SHARON',
    importance: 'high',
  },
  {
    name: { he: 'ראשון לציון', ar: 'ريشون لتسيون', ru: 'Ришон-ле-Цион', en: 'Rishon LeZion' },
    code: 'RLZ',
    lat: 31.973,
    lng: 34.7925,
    committee: 'CENTER',
    importance: 'high',
  },
  {
    name: { he: 'פתח תקווה', ar: 'بتاح تكفا', ru: 'Петах-Тиква', en: 'Petah Tikva' },
    code: 'PTK',
    lat: 32.0868,
    lng: 34.887,
    committee: 'CENTER',
    importance: 'medium',
  },
  {
    name: { he: 'אשדוד', ar: 'أشدود', ru: 'Ашдод', en: 'Ashdod' },
    code: 'ASD',
    lat: 31.804,
    lng: 34.6553,
    committee: 'SOUTH',
    importance: 'medium',
  },
  {
    name: { he: 'נצרת', ar: 'الناصرة', ru: 'Назарет', en: 'Nazareth' },
    code: 'NZR',
    lat: 32.6996,
    lng: 35.3035,
    committee: 'NORTH',
    importance: 'high',
  },
  {
    name: { he: 'אום אל-פחם', ar: 'أم الفحم', ru: 'Умм-эль-Фахм', en: 'Umm al-Fahm' },
    code: 'UMF',
    lat: 32.5193,
    lng: 35.1526,
    committee: 'NORTH',
    importance: 'medium',
  },
  {
    name: { he: 'הרצליה', ar: 'هرتسليا', ru: 'Герцлия', en: 'Herzliya' },
    code: 'HRZ',
    lat: 32.1629,
    lng: 34.7914,
    committee: 'SHARON',
    importance: 'medium',
  },
  {
    name: { he: 'כפר סבא', ar: 'كفار سابا', ru: 'Кфар-Саба', en: 'Kfar Saba' },
    code: 'KFS',
    lat: 32.178,
    lng: 34.9068,
    committee: 'SHARON',
    importance: 'low',
  },
  {
    name: { he: 'רהט', ar: 'رهط', ru: 'Рахат', en: 'Rahat' },
    code: 'RHT',
    lat: 31.3944,
    lng: 34.7551,
    committee: 'SOUTH',
    importance: 'medium',
  },
  {
    name: { he: 'עכו', ar: 'عكا', ru: 'Акко', en: 'Acre' },
    code: 'AKO',
    lat: 32.9272,
    lng: 35.0764,
    committee: 'NORTH',
    importance: 'medium',
  },
  {
    name: { he: 'אילת', ar: 'إيلات', ru: 'Эйлат', en: 'Eilat' },
    code: 'ELT',
    lat: 29.5577,
    lng: 34.9519,
    committee: 'SOUTH',
    importance: 'low',
  },
  {
    name: { he: 'טבריה', ar: 'طبرية', ru: 'Тверия', en: 'Tiberias' },
    code: 'TBR',
    lat: 32.7938,
    lng: 35.5311,
    committee: 'NORTH',
    importance: 'low',
  },
  {
    name: { he: 'מודיעין עילית', ar: 'موديعين عيليت', ru: 'Модиин-Илит', en: "Modi'in Illit" },
    code: 'MDI',
    lat: 31.9338,
    lng: 35.0432,
    committee: 'CENTER',
    importance: 'low',
    isBlocked: true,
  },
  {
    name: { he: 'ביתר עילית', ar: 'بيتار عيليت', ru: 'Бейтар-Илит', en: 'Beitar Illit' },
    code: 'BTR',
    lat: 31.695,
    lng: 35.1225,
    committee: 'JERU',
    importance: 'low',
    isBlocked: true,
  },
]

const partiesData: { name: LocalizedText; letter: string; isCooperating: boolean }[] = [
  {
    name: { he: 'העבודה', ar: 'العمل', ru: 'Авода', en: 'Labor' },
    letter: 'אמת',
    isCooperating: true,
  },
  {
    name: { he: 'ליכוד', ar: 'ليكود', ru: 'Ликуд', en: 'Likud' },
    letter: 'מחל',
    isCooperating: false,
  },
  {
    name: { he: 'יש עתיד', ar: 'يش عتيد', ru: 'Еш Атид', en: 'Yesh Atid' },
    letter: 'פה',
    isCooperating: true,
  },
  {
    name: {
      he: 'הציונות הדתית',
      ar: 'الصهيونية الدينية',
      ru: 'Религиозный сионизм',
      en: 'Religious Zionism',
    },
    letter: 'ט',
    isCooperating: false,
  },
  {
    name: { he: 'המחנה הממלכתי', ar: 'المعسكر الوطني', ru: 'Гос. лагерь', en: 'National Unity' },
    letter: 'כן',
    isCooperating: true,
  },
  { name: { he: 'ש"ס', ar: 'شاس', ru: 'ШАС', en: 'Shas' }, letter: 'שס', isCooperating: false },
  {
    name: { he: 'חד"ש-תע"ל', ar: 'الجبهة-التجمع', ru: 'ХАДАШ-ТААЛЬ', en: 'Hadash-Taal' },
    letter: 'ום',
    isCooperating: false,
  },
  {
    name: { he: 'ישראל ביתנו', ar: 'إسرائيل بيتنا', ru: 'Наш дом Израиль', en: 'Yisrael Beiteinu' },
    letter: 'ל',
    isCooperating: true,
  },
]

// Polling station definitions: [cityCode, count, startNumber]
const stationDistribution: [string, number, number][] = [
  ['TLV', 5, 10],
  ['JLM', 4, 20],
  ['HFA', 3, 30],
  ['BSV', 3, 40],
  ['NTN', 2, 50],
  ['RLZ', 2, 55],
  ['PTK', 2, 60],
  ['ASD', 2, 65],
  ['NZR', 2, 70],
  ['UMF', 2, 75],
  ['HRZ', 2, 80],
  ['KFS', 1, 85],
  ['RHT', 1, 86],
  ['AKO', 1, 87],
  ['ELT', 1, 88],
  ['TBR', 2, 89],
]

const hebrewAddresses = [
  'רחוב הרצל 15',
  'שדרות בן גוריון 42',
  'רחוב ז׳בוטינסקי 8',
  'רחוב ויצמן 23',
  'רחוב אלנבי 100',
  'רחוב דיזנגוף 55',
  'שדרות רוטשילד 30',
  'רחוב הנביאים 12',
  'רחוב יפו 67',
  'רחוב אגריפס 44',
  'רחוב בלפור 3',
  'שדרות הנשיא 18',
  'רחוב מוריה 25',
  'רחוב העצמאות 10',
  'רחוב שמעון הצדיק 7',
  'רחוב רמב"ם 33',
  'רחוב הגפן 9',
  'רחוב דרך חברון 50',
  'רחוב הפלמ"ח 21',
  'רחוב קרן היסוד 14',
  'רחוב ביאליק 6',
  'רחוב אבן גבירול 90',
  'רחוב המלך ג׳ורג 28',
  'רחוב נחלת בנימין 45',
  'רחוב שינקין 17',
  'רחוב פרישמן 39',
  'רחוב ארלוזורוב 52',
  'רחוב נורדאו 11',
  'רחוב הירקון 78',
  'רחוב בוגרשוב 63',
  'רחוב גורדון 22',
  'רחוב מזא"ה 5',
  'רחוב לילינבלום 31',
  'רחוב הכרמל 19',
  'רחוב בצלאל 16',
]

const hebrewLocationNames = [
  'בית ספר יסודי "אורנים"',
  'בית ספר "גבעת רם"',
  'מתנ"ס השכונה',
  'בית עם',
  'אולם ספורט עירוני',
  'בית ספר תיכון "הרצליה"',
  'גן ילדים "פרחים"',
  'מועדון קהילתי',
  'בית כנסת "אור חדש"',
  'מרכז קליטה',
  'ספריה עירונית',
  'בית ספר "רמון"',
  'מרכז קהילתי "שלום"',
  'בית ספר "נווה שלום"',
  'מתנ"ס מרכזי',
  'בית ספר "הגליל"',
  'אולם אירועים',
  'מרכז מסחרי',
  'בית ספר "הנגב"',
  'מועדון נוער',
  'בית ספר "אלון"',
  'בית ספר "הים"',
  'מרכז ספורט',
  'בית ספר "החורש"',
  'בניין עירייה',
  'מרכז רפואי',
  'בית ספר "השרון"',
  'גן ציבורי',
  'בית ספר "המעיין"',
  'מכון ויצמן',
  'בית ספר "הר הצופים"',
  'מרכז צעירים',
  'בית ספר "ירושלים"',
  'מועדון גמלאים',
  'בית ספר "הכרמל"',
]

const committeeNames = [
  'יוסף כהן',
  'שרה לוי',
  'דוד אברהם',
  'רחל מזרחי',
  'משה פרץ',
  'מיכל ביטון',
  'אריה גולן',
  'תמר שמעוני',
  'עמוס ברק',
  'נורית דהן',
]

const usersData = [
  {
    email: 'admin@mishmar.dev',
    password: 'Admin123!',
    role: 'admin',
    firstName: 'אלון',
    lastName: 'כהן',
    phone: '0521234567',
  },
  {
    email: 'hq1@mishmar.dev',
    password: 'Hq12345!',
    role: 'hq_operator',
    firstName: 'מיכל',
    lastName: 'לוי',
    phone: '0531234568',
  },
  {
    email: 'hq2@mishmar.dev',
    password: 'Hq12345!',
    role: 'hq_operator',
    firstName: 'דוד',
    lastName: 'ישראלי',
    phone: '0541234569',
  },
  {
    email: 'regional1@mishmar.dev',
    password: 'Reg12345!',
    role: 'regional_observer',
    firstName: 'שרה',
    lastName: 'אברהם',
    phone: '0501234570',
    committee: 'NORTH',
    cities: ['HFA', 'NZR', 'AKO'],
  },
  {
    email: 'regional2@mishmar.dev',
    password: 'Reg12345!',
    role: 'regional_observer',
    firstName: 'מוחמד',
    lastName: 'חסן',
    phone: '0581234571',
    committee: 'SOUTH',
    cities: ['BSV', 'ASD', 'RHT'],
  },
  {
    email: 'reviewer1@mishmar.dev',
    password: 'Rev12345!',
    role: 'protocol_reviewer',
    firstName: 'יעל',
    lastName: 'ברון',
    phone: '0521234572',
  },
  {
    email: 'reviewer2@mishmar.dev',
    password: 'Rev12345!',
    role: 'protocol_reviewer',
    firstName: 'נטלי',
    lastName: 'פרידמן',
    phone: '0531234573',
  },
  {
    email: 'telemarketer1@mishmar.dev',
    password: 'Tel12345!',
    role: 'telemarketer',
    firstName: 'אור',
    lastName: 'גולן',
    phone: '0541234574',
  },
  {
    email: 'telemarketer2@mishmar.dev',
    password: 'Tel12345!',
    role: 'telemarketer',
    firstName: 'ליאת',
    lastName: 'שמעון',
    phone: '0501234575',
  },
] as const

const registrantNames = [
  { firstName: 'יוסף', lastName: 'מזרחי' },
  { firstName: 'רחל', lastName: 'דוד' },
  { firstName: 'איתי', lastName: 'ביטון' },
  { firstName: 'שירה', lastName: 'פרץ' },
  { firstName: 'עומר', lastName: 'אוחנה' },
  { firstName: 'נועה', lastName: 'שלום' },
  { firstName: 'אריאל', lastName: 'ממן' },
  { firstName: 'תמר', lastName: 'בן דוד' },
  { firstName: 'אדם', lastName: 'סויסה' },
  { firstName: 'הילה', lastName: 'כהן' },
  { firstName: 'דניאל', lastName: 'אזולאי' },
  { firstName: 'מאיה', lastName: 'עמר' },
  { firstName: 'ליאם', lastName: 'מלכה' },
  { firstName: 'רוני', lastName: 'גבאי' },
  { firstName: 'אחמד', lastName: 'טאהא' },
  { firstName: 'פאטמה', lastName: 'חוסיין' },
  { firstName: 'סרגיי', lastName: 'קוזלוב' },
  { firstName: 'אנה', lastName: 'פטרוב' },
  { firstName: 'ג׳ון', lastName: 'סמית' },
  { firstName: 'רינת', lastName: 'אלון' },
]

type RegistrantStatus = 'pending_sms' | 'verified' | 'approved' | 'frozen' | 'cannot' | 'review'
type Locale = 'he' | 'ar' | 'ru' | 'en'
// status, smsVerified, idVerified, locale
const registrantStatuses: [RegistrantStatus, boolean, boolean, Locale][] = [
  ['pending_sms', false, false, 'he'],
  ['pending_sms', false, false, 'he'],
  ['pending_sms', false, false, 'ar'],
  ['verified', true, false, 'he'],
  ['verified', true, false, 'he'],
  ['verified', true, false, 'ru'],
  ['approved', true, true, 'he'],
  ['approved', true, true, 'he'],
  ['approved', true, true, 'he'],
  ['approved', true, true, 'he'],
  ['approved', true, true, 'ar'],
  ['approved', true, true, 'he'],
  ['approved', true, true, 'ru'],
  ['approved', true, true, 'he'],
  ['frozen', true, true, 'ar'],
  ['frozen', true, true, 'he'],
  ['cannot', true, false, 'he'],
  ['cannot', true, false, 'he'],
  ['review', true, false, 'en'],
  ['review', true, false, 'he'],
]

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------

async function seed() {
  console.log('Initializing Payload...')
  const payload = await getPayload({ config })

  // ---- Clear ----
  const collectionsToDelete = [
    'sms-log',
    'telemarketing-cards',
    'protocols',
    'hq-messages',
    'reports',
    'assignments',
    'registrants',
    'users',
    'polling-stations',
    'parties',
    'cities',
    'regional-committees',
  ] as const

  for (const slug of collectionsToDelete) {
    try {
      await payload.delete({
        collection: slug as any,
        where: { id: { exists: true } },
        overrideAccess: true,
      })
      console.log(`  Cleared ${slug}`)
    } catch {
      console.log(`  Skipped ${slug} (empty or error)`)
    }
  }

  // ---- 1. Regional Committees ----
  console.log('\nSeeding regional-committees (5)...')
  const committeeMap: Record<string, string> = {}
  for (const rc of regionalCommitteesData) {
    const doc = await payload.create({
      collection: 'regional-committees',
      data: { name: rc.name.he, code: rc.code },
      overrideAccess: true,
    })
    for (const loc of ['ar', 'ru', 'en'] as const) {
      await payload.update({
        collection: 'regional-committees',
        id: doc.id,
        data: { name: rc.name[loc] },
        locale: loc,
        overrideAccess: true,
      })
    }
    committeeMap[rc.code] = doc.id
  }
  console.log('  -> Created 5 regional committees')

  // ---- 2. Cities ----
  console.log('\nSeeding cities (18)...')
  const cityMap: Record<string, string> = {}
  for (const city of citiesData) {
    const doc = await payload.create({
      collection: 'cities',
      data: {
        name: city.name.he,
        code: city.code,
        lat: city.lat,
        lng: city.lng,
        regionalCommittee: committeeMap[city.committee],
        importance: city.importance,
        isBlocked: city.isBlocked ?? false,
      },
      overrideAccess: true,
    })
    for (const loc of ['ar', 'ru', 'en'] as const) {
      await payload.update({
        collection: 'cities',
        id: doc.id,
        data: { name: city.name[loc] },
        locale: loc,
        overrideAccess: true,
      })
    }
    cityMap[city.code] = doc.id
  }
  console.log('  -> Created 18 cities')

  // ---- 3. Parties ----
  console.log('\nSeeding parties (8)...')
  const partyIds: string[] = []
  for (const party of partiesData) {
    const doc = await payload.create({
      collection: 'parties',
      data: {
        name: party.name.he,
        letter: party.letter,
        isCooperating: party.isCooperating,
      },
      overrideAccess: true,
    })
    for (const loc of ['ar', 'ru', 'en'] as const) {
      await payload.update({
        collection: 'parties',
        id: doc.id,
        data: { name: party.name[loc] },
        locale: loc,
        overrideAccess: true,
      })
    }
    partyIds.push(doc.id)
  }
  console.log('  -> Created 8 parties')

  // ---- 4. Polling Stations ----
  console.log('\nSeeding polling-stations (35)...')
  const stations: { id: string; cityCode: string; cityId: string }[] = []
  let stationIdx = 0
  for (const [cityCode, count, startNum] of stationDistribution) {
    const cityId = cityMap[cityCode]
    const cityData = citiesData.find((c) => c.code === cityCode)!
    for (let i = 0; i < count; i++) {
      const num = startNum + i
      const isTarget = stationIdx % 4 === 0 // ~25% are target
      const doc = await payload.create({
        collection: 'polling-stations',
        data: {
          stationNumber: `${num}.${i + 1}`,
          city: cityId,
          address: hebrewAddresses[stationIdx % hebrewAddresses.length],
          locationName: hebrewLocationNames[stationIdx % hebrewLocationNames.length],
          lat: cityData.lat + (Math.random() - 0.5) * 0.02,
          lng: cityData.lng + (Math.random() - 0.5) * 0.02,
          voterCount: 200 + Math.floor(Math.random() * 600),
          committeeMembers: [
            { name: committeeNames[stationIdx % committeeNames.length], role: 'יו"ר' },
            { name: committeeNames[(stationIdx + 1) % committeeNames.length], role: 'מזכיר' },
            { name: committeeNames[(stationIdx + 2) % committeeNames.length], role: 'חבר' },
          ],
          partyLists: [
            { party: partyIds[0], letter: partiesData[0].letter },
            { party: partyIds[1], letter: partiesData[1].letter },
            { party: partyIds[2], letter: partiesData[2].letter },
            {
              party: partyIds[stationIdx % partyIds.length],
              letter: partiesData[stationIdx % partiesData.length].letter,
            },
          ],
          isTarget,
        },
        overrideAccess: true,
      })
      stations.push({ id: doc.id, cityCode, cityId })
      stationIdx++
    }
  }
  console.log(`  -> Created ${stations.length} polling stations`)

  // ---- 5. Users ----
  console.log('\nSeeding users (9)...')
  const userMap: Record<string, string> = {}
  for (const u of usersData) {
    const data: Record<string, any> = {
      email: u.email,
      password: u.password,
      role: u.role,
      firstName: u.firstName,
      lastName: u.lastName,
      phone: u.phone,
    }
    if ('committee' in u && u.committee) {
      data.assignedRegionalCommittee = committeeMap[u.committee]
    }
    if ('cities' in u && u.cities) {
      data.assignedCities = u.cities.map((c: string) => cityMap[c])
    }
    const doc = await payload.create({
      collection: 'users',
      data,
      overrideAccess: true,
    })
    userMap[u.email] = doc.id
  }
  console.log('  -> Created 9 users')

  // ---- 6. Registrants ----
  console.log('\nSeeding registrants (20)...')
  const registrantIds: string[] = []
  const registrantPhones: string[] = []
  const cityCodesList = citiesData.filter((c) => !c.isBlocked).map((c) => c.code)
  for (let i = 0; i < 20; i++) {
    const [status, smsVerified, idVerified, locale] = registrantStatuses[i]
    const phone = generatePhone(i)
    registrantPhones.push(phone)
    const doc = await payload.create({
      collection: 'registrants',
      data: {
        idNumber: generateIsraeliId(i),
        firstName: registrantNames[i].firstName,
        lastName: registrantNames[i].lastName,
        birthYear: 1970 + ((i * 3) % 40),
        phone,
        email: `registrant${i}@example.com`,
        residenceCity: cityMap[cityCodesList[i % cityCodesList.length]],
        personalToken: nanoid(21),
        status,
        smsVerified,
        idVerified,
        locale,
      },
      overrideAccess: true,
    })
    registrantIds.push(doc.id)
  }
  console.log('  -> Created 20 registrants')

  // ---- 7. Assignments ----
  console.log('\nSeeding assignments (12)...')
  // Approved registrants: indices 6-13
  const assignmentDefs: {
    regIdx: number
    stIdx: number
    shift: string
    status: string
    arrivedAt?: string
    shiftEndedAt?: string
  }[] = [
    // Active (6) — 3 with arrivedAt
    { regIdx: 6, stIdx: 0, shift: 'morning', status: 'active', arrivedAt: hoursAgo(4) },
    { regIdx: 7, stIdx: 3, shift: 'evening', status: 'active', arrivedAt: hoursAgo(2) },
    { regIdx: 8, stIdx: 6, shift: 'double', status: 'active', arrivedAt: hoursAgo(1) },
    { regIdx: 9, stIdx: 9, shift: 'morning', status: 'active' },
    { regIdx: 10, stIdx: 12, shift: 'evening', status: 'active' },
    { regIdx: 11, stIdx: 15, shift: 'counting', status: 'active' },
    // Completed (3)
    {
      regIdx: 12,
      stIdx: 18,
      shift: 'morning',
      status: 'completed',
      arrivedAt: hoursAgo(12),
      shiftEndedAt: hoursAgo(5),
    },
    {
      regIdx: 13,
      stIdx: 21,
      shift: 'evening',
      status: 'completed',
      arrivedAt: hoursAgo(10),
      shiftEndedAt: hoursAgo(3),
    },
    {
      regIdx: 6,
      stIdx: 24,
      shift: 'counting',
      status: 'completed',
      arrivedAt: hoursAgo(14),
      shiftEndedAt: hoursAgo(8),
    },
    // Cancelled (3)
    { regIdx: 7, stIdx: 27, shift: 'morning', status: 'cancelled' },
    { regIdx: 8, stIdx: 29, shift: 'evening', status: 'cancelled' },
    { regIdx: 9, stIdx: 31, shift: 'double', status: 'cancelled' },
  ]

  const assignmentIds: string[] = []
  const assignmentMeta: { registrantId: string; stationId: string; cityId: string }[] = []
  for (let i = 0; i < assignmentDefs.length; i++) {
    const a = assignmentDefs[i]
    const station = stations[a.stIdx]
    const data: Record<string, any> = {
      registrant: registrantIds[a.regIdx],
      pollingStation: station.id,
      city: station.cityId,
      shift: a.shift,
      party: partyIds[i % partyIds.length],
      status: a.status,
      ageConfirmed: true,
    }
    if (a.arrivedAt) data.arrivedAt = a.arrivedAt
    if (a.shiftEndedAt) data.shiftEndedAt = a.shiftEndedAt
    const doc = await payload.create({
      collection: 'assignments',
      data,
      overrideAccess: true,
    })
    assignmentIds.push(doc.id)
    assignmentMeta.push({
      registrantId: registrantIds[a.regIdx],
      stationId: station.id,
      cityId: station.cityId,
    })
  }
  console.log('  -> Created 12 assignments')

  // ---- 8. Reports ----
  console.log('\nSeeding reports (18)...')
  const reportDefs: {
    aIdx: number
    type: string
    status: string
    urgency: string
    title?: string
    description?: string
    tags?: string[]
    inspectionData?: any
    resultsData?: any
    forwardedToRegional?: boolean
  }[] = [
    {
      aIdx: 0,
      type: 'arrival',
      status: 'handled',
      urgency: 'blue',
      title: 'הגעה לקלפי',
      description: 'הגעתי בזמן, הכל תקין',
    },
    {
      aIdx: 0,
      type: 'committee_check',
      status: 'handled',
      urgency: 'blue',
      inspectionData: { committeeMembersPresent: 5, allPresent: true },
    },
    {
      aIdx: 1,
      type: 'arrival',
      status: 'handled',
      urgency: 'blue',
      title: 'הגעה',
      description: 'הגעתי לקלפי',
    },
    {
      aIdx: 1,
      type: 'inspection',
      status: 'in_progress',
      urgency: 'yellow',
      tags: ['irregularity'],
      inspectionData: { boothsAccessible: false, missingPartitions: 2 },
      forwardedToRegional: true,
      title: 'בעיות נגישות',
      description: 'חסרות מחיצות בתאי ההצבעה',
    },
    { aIdx: 2, type: 'arrival', status: 'new', urgency: 'blue' },
    {
      aIdx: 2,
      type: 'report_to_hq',
      status: 'new',
      urgency: 'red',
      tags: ['urgent', 'violence'],
      title: 'אלימות כלפי משקיפים',
      description: 'חבר ועדה התנהג באלימות כלפי המשקיף, נדרשת התערבות משטרתית',
    },
    {
      aIdx: 3,
      type: 'ballot_open',
      status: 'handled',
      urgency: 'blue',
      title: 'פתיחת קלפי',
      description: 'הקלפי נפתחה בזמן',
    },
    {
      aIdx: 3,
      type: 'inspection',
      status: 'handled',
      urgency: 'yellow',
      tags: ['technical'],
      inspectionData: { screenNotWorking: true },
      title: 'תקלה טכנית',
      description: 'מסך המחשב לא עובד',
    },
    { aIdx: 4, type: 'arrival', status: 'handled', urgency: 'blue' },
    { aIdx: 5, type: 'arrival', status: 'new', urgency: 'blue' },
    // Completed assignments
    {
      aIdx: 6,
      type: 'results_entry',
      status: 'handled',
      urgency: 'blue',
      resultsData: { אמת: 245, מחל: 312, פה: 189, invalid: 12, total: 758 },
    },
    {
      aIdx: 6,
      type: 'shift_end',
      status: 'handled',
      urgency: 'blue',
      title: 'סיום משמרת',
      description: 'המשמרת הסתיימה כסדרה',
    },
    { aIdx: 7, type: 'ballot_close', status: 'handled', urgency: 'blue' },
    {
      aIdx: 7,
      type: 'results_entry',
      status: 'in_progress',
      urgency: 'yellow',
      resultsData: { אמת: 198, מחל: 267, פה: 301, invalid: 5, total: 771 },
      title: 'תוצאות חלקיות',
      description: 'ממתין לאישור סופי',
    },
    { aIdx: 7, type: 'shift_end', status: 'handled', urgency: 'blue' },
    {
      aIdx: 8,
      type: 'inspection',
      status: 'handled',
      urgency: 'red',
      tags: ['legal', 'irregularity'],
      inspectionData: { illegalCampaigning: true, distance: '15m' },
      forwardedToRegional: true,
      title: 'תעמולה לא חוקית',
      description: 'נמצאו שלטי תעמולה במרחק 15 מטר מהקלפי',
    },
    {
      aIdx: 8,
      type: 'results_entry',
      status: 'handled',
      urgency: 'blue',
      resultsData: { אמת: 301, מחל: 156, פה: 220, invalid: 8, total: 685 },
    },
    { aIdx: 8, type: 'shift_end', status: 'handled', urgency: 'blue' },
  ]

  for (const r of reportDefs) {
    const meta = assignmentMeta[r.aIdx]
    await payload.create({
      collection: 'reports',
      data: {
        assignment: assignmentIds[r.aIdx],
        registrant: meta.registrantId,
        pollingStation: meta.stationId,
        type: r.type,
        status: r.status,
        urgency: r.urgency,
        title: r.title,
        description: r.description,
        tags: r.tags,
        inspectionData: r.inspectionData,
        resultsData: r.resultsData,
        forwardedToRegional: r.forwardedToRegional ?? false,
      },
      overrideAccess: true,
    })
  }
  console.log('  -> Created 18 reports')

  // ---- 9. HQ Messages ----
  console.log('\nSeeding hq-messages (10)...')
  const hq1Id = userMap['hq1@mishmar.dev']
  const hq2Id = userMap['hq2@mishmar.dev']

  const messageDefs: {
    aIdx: number
    direction: string
    content: string
    isRead: boolean
    sentBy?: string
    questionType?: string
    choices?: { label: string }[]
    answer?: string
    smsSent?: boolean
  }[] = [
    {
      aIdx: 0,
      direction: 'to_observer',
      content: 'שלום, האם הגעת לקלפי?',
      isRead: true,
      sentBy: hq1Id,
    },
    { aIdx: 0, direction: 'from_observer', content: 'כן, הגעתי ומתחיל עבודה', isRead: true },
    {
      aIdx: 1,
      direction: 'to_observer',
      content: 'האם יש בעיות נגישות בקלפי?',
      isRead: true,
      sentBy: hq1Id,
      questionType: 'yes_no',
      choices: [{ label: 'כן' }, { label: 'לא' }],
      answer: 'כן',
      smsSent: true,
    },
    {
      aIdx: 2,
      direction: 'to_observer',
      content: 'אנא דווח על מספר הנוכחים בוועדה',
      isRead: false,
      sentBy: hq2Id,
    },
    { aIdx: 2, direction: 'from_observer', content: 'יש 4 חברי ועדה מתוך 5', isRead: true },
    {
      aIdx: 3,
      direction: 'to_observer',
      content: 'שים לב לדווח על כל חריגה',
      isRead: true,
      sentBy: hq1Id,
    },
    { aIdx: 4, direction: 'from_observer', content: 'הקלפי נפתחה בזמן, הכל תקין', isRead: false },
    {
      aIdx: 5,
      direction: 'to_observer',
      content: 'האם אתה צריך סיוע משפטי?',
      isRead: false,
      sentBy: hq2Id,
      questionType: 'multiple_choice',
      choices: [{ label: 'כן, דחוף' }, { label: 'כן, לא דחוף' }, { label: 'לא' }],
      smsSent: true,
    },
    {
      aIdx: 6,
      direction: 'from_observer',
      content: 'סיימתי את המשמרת, הכל היה תקין',
      isRead: true,
    },
    {
      aIdx: 7,
      direction: 'to_observer',
      content: 'תודה על הדיווח, יום טוב',
      isRead: true,
      sentBy: hq1Id,
    },
  ]

  for (const m of messageDefs) {
    const meta = assignmentMeta[m.aIdx]
    await payload.create({
      collection: 'hq-messages',
      data: {
        assignment: assignmentIds[m.aIdx],
        registrant: meta.registrantId,
        direction: m.direction,
        content: m.content,
        isRead: m.isRead,
        sentBy: m.sentBy,
        questionType: m.questionType,
        choices: m.choices,
        answer: m.answer,
        smsSent: m.smsSent ?? false,
      },
      overrideAccess: true,
    })
  }
  console.log('  -> Created 10 HQ messages')

  // ---- 10. Protocols ----
  console.log('\nSeeding protocols (8)...')
  const reviewer1Id = userMap['reviewer1@mishmar.dev']
  const reviewer2Id = userMap['reviewer2@mishmar.dev']

  const protocolDefs: {
    stIdx: number
    status: string
    reviewer?: string
    voteData?: any
    notes?: string
    scanIssue?: boolean
  }[] = [
    { stIdx: 0, status: 'pending' },
    { stIdx: 2, status: 'pending' },
    { stIdx: 5, status: 'in_review', reviewer: reviewer1Id },
    { stIdx: 8, status: 'in_review', reviewer: reviewer2Id },
    {
      stIdx: 10,
      status: 'reviewed',
      reviewer: reviewer1Id,
      voteData: { אמת: 245, מחל: 312, פה: 189, invalid: 12 },
    },
    {
      stIdx: 15,
      status: 'reviewed',
      reviewer: reviewer2Id,
      voteData: { אמת: 198, מחל: 267, פה: 301, invalid: 5 },
      notes: 'תוצאות תקינות',
    },
    {
      stIdx: 20,
      status: 'has_discrepancy',
      reviewer: reviewer1Id,
      voteData: { אמת: 301, מחל: 156, פה: 220, invalid: 8 },
      notes: 'סכום קולות לא תואם מספר מצביעים',
      scanIssue: true,
    },
    { stIdx: 25, status: 'pending' },
  ]

  for (const p of protocolDefs) {
    const station = stations[p.stIdx]
    await payload.create({
      collection: 'protocols',
      data: {
        pollingStation: station.id,
        city: station.cityId,
        status: p.status,
        assignedReviewer: p.reviewer,
        voteData: p.voteData,
        notes: p.notes,
        scanIssue: p.scanIssue ?? false,
      },
      overrideAccess: true,
    })
  }
  console.log('  -> Created 8 protocols')

  // ---- 11. Telemarketing Cards ----
  console.log('\nSeeding telemarketing-cards (8)...')
  const tm1Id = userMap['telemarketer1@mishmar.dev']
  const tm2Id = userMap['telemarketer2@mishmar.dev']

  const tmDefs: { regIdx: number; status: string; lockedBy?: string; callHistory?: any[] }[] = [
    { regIdx: 0, status: 'new' },
    {
      regIdx: 1,
      status: 'contacted',
      lockedBy: tm1Id,
      callHistory: [
        {
          calledAt: hoursAgo(48),
          duration: 120,
          outcome: 'answered',
          notes: 'התקשרנו, ביקש לחזור',
        },
      ],
    },
    {
      regIdx: 2,
      status: 'callback',
      lockedBy: tm1Id,
      callHistory: [
        { calledAt: hoursAgo(72), duration: 60, outcome: 'no_answer' },
        { calledAt: hoursAgo(24), duration: 90, outcome: 'callback', notes: 'ביקש שנחזור מחר' },
      ],
    },
    {
      regIdx: 3,
      status: 'completed',
      callHistory: [
        { calledAt: hoursAgo(96), duration: 180, outcome: 'completed', notes: 'אישר הרשמה' },
      ],
    },
    {
      regIdx: 4,
      status: 'unreachable',
      callHistory: [
        { calledAt: hoursAgo(120), duration: 0, outcome: 'no_answer' },
        { calledAt: hoursAgo(72), duration: 0, outcome: 'no_answer' },
        { calledAt: hoursAgo(24), duration: 0, outcome: 'unreachable' },
      ],
    },
    { regIdx: 5, status: 'new' },
    {
      regIdx: 18,
      status: 'contacted',
      lockedBy: tm2Id,
      callHistory: [
        { calledAt: hoursAgo(12), duration: 150, outcome: 'answered', notes: 'needs review' },
      ],
    },
    { regIdx: 19, status: 'new' },
  ]

  for (const t of tmDefs) {
    const data: Record<string, any> = {
      registrant: registrantIds[t.regIdx],
      status: t.status,
      callHistory: t.callHistory,
    }
    if (t.lockedBy) {
      data.lockedBy = t.lockedBy
      data.lockedAt = new Date().toISOString()
    }
    await payload.create({
      collection: 'telemarketing-cards',
      data,
      overrideAccess: true,
    })
  }
  console.log('  -> Created 8 telemarketing cards')

  // ---- 12. SMS Log ----
  console.log('\nSeeding sms-log (15)...')
  const smsLogDefs: {
    regIdx: number
    type: string
    content: string
    status: string
    providerMessageId?: string
  }[] = [
    {
      regIdx: 0,
      type: 'verification',
      content: 'הקישור האישי שלך: https://mishmar.dev/m/abc123',
      status: 'sent',
      providerMessageId: 'msg_001',
    },
    {
      regIdx: 1,
      type: 'verification',
      content: 'הקישור האישי שלך: https://mishmar.dev/m/def456',
      status: 'sent',
      providerMessageId: 'msg_002',
    },
    {
      regIdx: 2,
      type: 'verification',
      content: 'הקישור האישי שלך: https://mishmar.dev/m/ghi789',
      status: 'failed',
    },
    {
      regIdx: 3,
      type: 'verification',
      content: 'הקישור האישי שלך: https://mishmar.dev/m/jkl012',
      status: 'sent',
      providerMessageId: 'msg_004',
    },
    {
      regIdx: 4,
      type: 'verification',
      content: 'הקישור האישי שלך: https://mishmar.dev/m/mno345',
      status: 'sent',
      providerMessageId: 'msg_005',
    },
    {
      regIdx: 6,
      type: 'assignment',
      content: 'שובצת לקלפי בתל אביב, משמרת בוקר',
      status: 'sent',
      providerMessageId: 'msg_006',
    },
    {
      regIdx: 7,
      type: 'assignment',
      content: 'שובצת לקלפי בירושלים, משמרת ערב',
      status: 'sent',
      providerMessageId: 'msg_007',
    },
    {
      regIdx: 8,
      type: 'assignment',
      content: 'שובצת לקלפי בחיפה, משמרת כפולה',
      status: 'sent',
      providerMessageId: 'msg_008',
    },
    {
      regIdx: 9,
      type: 'assignment',
      content: 'שובצת לקלפי בבאר שבע, משמרת בוקר',
      status: 'pending',
    },
    {
      regIdx: 10,
      type: 'assignment',
      content: 'שובצת לקלפי בנתניה, משמרת ערב',
      status: 'sent',
      providerMessageId: 'msg_010',
    },
    {
      regIdx: 6,
      type: 'hq_reply',
      content: 'תודה על הדיווח, המשך לעדכן',
      status: 'sent',
      providerMessageId: 'msg_011',
    },
    {
      regIdx: 7,
      type: 'hq_reply',
      content: 'קיבלנו, צוות משפטי בדרך',
      status: 'sent',
      providerMessageId: 'msg_012',
    },
    { regIdx: 8, type: 'hq_reply', content: 'נא לתעד בתמונות', status: 'failed' },
    {
      regIdx: 14,
      type: 'general',
      content: 'החשבון שלך הוקפא, פנה למטה',
      status: 'sent',
      providerMessageId: 'msg_014',
    },
    {
      regIdx: 15,
      type: 'general',
      content: 'החשבון שלך הוקפא, פנה למטה',
      status: 'sent',
      providerMessageId: 'msg_015',
    },
  ]

  for (const s of smsLogDefs) {
    await payload.create({
      collection: 'sms-log',
      data: {
        phone: registrantPhones[s.regIdx],
        registrant: registrantIds[s.regIdx],
        type: s.type,
        content: s.content,
        status: s.status,
        providerMessageId: s.providerMessageId,
      },
      overrideAccess: true,
    })
  }
  console.log('  -> Created 15 SMS log entries')

  // ---- 13. Election Settings (Global) ----
  console.log('\nSeeding election-settings...')
  await payload.updateGlobal({
    slug: 'election-settings',
    data: {
      electionDate: '2026-03-15T00:00:00.000Z',
      assignmentOpen: true,
      countingShiftEnabled: true,
      shiftTimes: {
        morningStart: '06:30',
        morningEnd: '14:00',
        eveningStart: '14:00',
        eveningEnd: '22:00',
        countingStart: '22:00',
      },
      assignmentLevels: [
        { importance: 'critical', maxObservers: 4 },
        { importance: 'high', maxObservers: 3 },
        { importance: 'medium', maxObservers: 2 },
        { importance: 'low', maxObservers: 1 },
      ],
      trainingVideos: [
        { title: 'הדרכה למשקיפים - מבוא', url: 'https://example.com/training-1' },
        { title: 'מה עושים ביום הבחירות', url: 'https://example.com/training-2' },
        { title: 'דיווח ותוצאות', url: 'https://example.com/training-3' },
      ],
      faqItems: [
        {
          question: 'מה תפקיד המשקיף?',
          answer: 'המשקיף מוודא שהבחירות מתנהלות כחוק ומדווח על חריגות.',
        },
        { question: 'מתי מתחילה המשמרת?', answer: 'משמרת בוקר ב-06:30, משמרת ערב ב-14:00.' },
        {
          question: 'מה עושים במקרה של אלימות?',
          answer: 'דווחו מיידית למטה דרך האפליקציה ואל תסתכנו.',
        },
      ],
      socialLinks: {
        facebook: 'https://facebook.com/mishmar-bechirot',
        twitter: 'https://twitter.com/mishmar_il',
        telegram: 'https://t.me/mishmar_bechirot',
        whatsapp: 'https://wa.me/972501234567',
      },
    },
    overrideAccess: true,
  })

  // Set English translations for localized global fields
  await payload.updateGlobal({
    slug: 'election-settings',
    locale: 'en',
    data: {
      trainingVideos: [
        { title: 'Observer Training - Introduction', url: 'https://example.com/training-1' },
        { title: 'Election Day Guide', url: 'https://example.com/training-2' },
        { title: 'Reporting and Results', url: 'https://example.com/training-3' },
      ],
      faqItems: [
        {
          question: 'What is the observer role?',
          answer: 'Observers ensure elections run lawfully and report irregularities.',
        },
        {
          question: 'When does the shift start?',
          answer: 'Morning shift at 06:30, evening shift at 14:00.',
        },
        {
          question: 'What to do in case of violence?',
          answer: 'Report immediately to HQ via the app. Do not put yourself at risk.',
        },
      ],
    },
    overrideAccess: true,
  })

  console.log('  -> Updated election settings')

  // ---- Done ----
  console.log('\n=== Seed complete! ===')
  console.log('Login: admin@mishmar.dev / Admin123!')
  process.exit(0)
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
