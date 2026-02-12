import type { CollectionSlug, Endpoint, Where } from 'payload'
import type { PayloadEvent, SanitizedPayloadEventsConfig, UserRole } from './types'

const EVENTS_COLLECTION = 'payload-events' as CollectionSlug

/**
 * Resolve which collection event names this user may receive.
 * Returns null if the user can see all events.
 */
const getAllowedEventPrefixes = (
  userRole: UserRole | undefined,
  config: SanitizedPayloadEventsConfig,
): string[] | null => {
  if (!userRole) return []

  const roleMap = config.eventFilter.roleCollections
  // Admin sees everything by default
  if (userRole === 'admin' && (!roleMap || !roleMap.admin)) return null

  const allowed = roleMap?.[userRole]
  if (!allowed) {
    // If no mapping configured, admin sees all, others see none
    return userRole === 'admin' ? null : []
  }
  if (allowed === 'all') return null
  return allowed as string[]
}

export const createSSEEndpoint = (config: SanitizedPayloadEventsConfig): Endpoint => ({
  path: '/_events/stream',
  method: 'get',
  handler: async (req) => {
    // Auth check — require authenticated user
    if (!req.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!req.url) {
      return new Response('Bad Request', { status: 400 })
    }

    const userRole = (req.user as { role?: UserRole }).role
    const allowedPrefixes = getAllowedEventPrefixes(userRole, config)

    // If user has no allowed collections, reject
    if (allowedPrefixes && allowedPrefixes.length === 0) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const url = new URL(req.url)
    const eventsParam = url.searchParams.get('events')
    const lastEventIdParam = url.searchParams.get('lastEventId') || req.headers.get('Last-Event-ID')

    // Parse events filter from query param
    const eventsFilter = eventsParam ? eventsParam.split(',') : null

    // Track last sent event ID
    let lastEventId = lastEventIdParam || null

    // Create readable stream for SSE
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder()
        const connectionTime = new Date()

        // Send initial connection message
        controller.enqueue(encoder.encode(': connected\n\n'))

        // Polling function
        const poll = async () => {
          try {
            // Build where clause
            const whereConditions: Where[] = []

            if (lastEventId) {
              whereConditions.push({ id: { greater_than: lastEventId } })
            } else {
              whereConditions.push({ createdAt: { greater_than_equal: connectionTime } })
            }

            if (eventsFilter && eventsFilter.length > 0) {
              whereConditions.push({ name: { in: eventsFilter } })
            }

            // Apply role-based event filtering
            if (allowedPrefixes) {
              const prefixConditions = allowedPrefixes.map((prefix) => ({
                name: { like: `${prefix}.%` },
              }))
              if (prefixConditions.length > 0) {
                whereConditions.push({ or: prefixConditions })
              }
            }

            const where: Where = whereConditions.length > 0 ? { and: whereConditions } : {}

            const events = await req.payload.find({
              collection: EVENTS_COLLECTION,
              where,
              sort: 'createdAt',
              limit: 100,
              overrideAccess: true,
            })

            // Send events
            for (const event of events.docs as PayloadEvent[]) {
              const eventData = {
                id: event.id,
                name: event.name,
                payload: event.payload,
                createdAt: event.createdAt,
              }

              const message = `id: ${event.id}\nevent: change\ndata: ${JSON.stringify(eventData)}\n\n`
              controller.enqueue(encoder.encode(message))

              lastEventId = String(event.id)
            }
          } catch (error) {
            req.payload.logger.error(`[payload-events] SSE poll error: ${error}`)
          }
        }

        // Initial poll
        await poll()

        // Set up polling interval
        const interval = setInterval(poll, config.pollIntervalMs)

        // Handle client disconnect
        req.signal?.addEventListener('abort', () => {
          clearInterval(interval)
          controller.close()
        })
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no', // Disable nginx buffering
      },
    })
  },
})
