import type { CollectionSlug, Payload } from 'payload'
import type { SanitizedPayloadEventsConfig } from './types'

const EVENTS_COLLECTION = 'payload-events' as CollectionSlug

let cleanupInterval: NodeJS.Timeout | null = null

export const startCleanupJob = (payload: Payload, config: SanitizedPayloadEventsConfig) => {
  if (config.disabled) return

  const runCleanup = async () => {
    try {
      const cutoffDate = new Date(Date.now() - config.retentionMs)

      const result = await payload.delete({
        collection: EVENTS_COLLECTION,
        where: {
          createdAt: {
            less_than: cutoffDate.toISOString(),
          },
        },
      })

      if (result.docs && result.docs.length > 0) {
        payload.logger.info(`[payload-events] Cleaned up ${result.docs.length} old events`)
      }
    } catch (error) {
      payload.logger.error(`[payload-events] Cleanup error: ${error}`)
    }
  }

  // Initial cleanup
  runCleanup()

  // Set up interval using configurable value
  cleanupInterval = setInterval(runCleanup, config.cleanupIntervalMs)

  payload.logger.info(
    `[payload-events] Cleanup job started (retention: ${config.retentionMs}ms, interval: ${config.cleanupIntervalMs}ms)`,
  )
}

export const stopCleanupJob = () => {
  if (cleanupInterval) {
    clearInterval(cleanupInterval)
    cleanupInterval = null
  }
}
