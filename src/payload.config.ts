import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { RegionalCommittees } from './collections/RegionalCommittees'
import { Cities } from './collections/Cities'
import { PollingStations } from './collections/PollingStations'
import { Parties } from './collections/Parties'
import { Registrants } from './collections/Registrants'
import { Assignments } from './collections/Assignments'
import { Reports } from './collections/Reports'
import { HQMessages } from './collections/HQMessages'
import { Protocols } from './collections/Protocols'
import { TelemarketingCards } from './collections/TelemarketingCards'
import { SMSLog } from './collections/SMSLog'
import { ElectionSettings } from './globals/ElectionSettings'
import { payloadEventsPlugin } from '@/plugins/payload-events'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

if (!process.env.PAYLOAD_SECRET) {
  console.warn('WARNING: PAYLOAD_SECRET environment variable is not set. Using insecure default.')
}

if (!process.env.DATABASE_URL) {
  console.warn('WARNING: DATABASE_URL environment variable is not set. Using default.')
}

const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  localization: {
    locales: [
      { label: 'Hebrew', code: 'he' },
      { label: 'Arabic', code: 'ar' },
      { label: 'Russian', code: 'ru' },
      { label: 'English', code: 'en' },
    ],
    defaultLocale: 'he',
    fallback: true,
  },
  cors: [serverURL],
  csrf: [serverURL],
  collections: [
    Users,
    Media,
    RegionalCommittees,
    Cities,
    PollingStations,
    Parties,
    Registrants,
    Assignments,
    Reports,
    HQMessages,
    Protocols,
    TelemarketingCards,
    SMSLog,
  ],
  globals: [ElectionSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'dev-secret-change-me',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URL || 'mongodb://localhost:27017/mishmarbechirot',
  }),
  sharp,
  plugins: [
    payloadEventsPlugin({ admin: { hidden: false }, pollIntervalMs: 500 }),
    vercelBlobStorage({
      collections: {
        media: true,
      },
      token: process.env.BLOB_READ_WRITE_TOKEN || '',
    }),
  ],
})
