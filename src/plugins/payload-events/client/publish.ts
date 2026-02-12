'use server'

import type { CollectionSlug } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'

const EVENTS_COLLECTION = 'payload-events' as CollectionSlug

export async function publish(name: string, payload: Record<string, unknown>) {
  const payloadInstance = await getPayload({ config })

  return payloadInstance.create({
    collection: EVENTS_COLLECTION,
    data: { name, payload },
    overrideAccess: true,
  })
}
