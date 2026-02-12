import type { CollectionSlug, CollectionAdminOptions } from 'payload'
import type { ReactNode } from 'react'

export type UserRole =
  | 'admin'
  | 'hq_operator'
  | 'regional_observer'
  | 'protocol_reviewer'
  | 'telemarketer'

export interface EventFilterConfig {
  /**
   * Map of user roles to collection slugs they can receive events for.
   * If a role is not listed, no events are sent.
   * 'admin' defaults to all collections if not specified.
   */
  roleCollections?: Partial<Record<UserRole, CollectionSlug[] | 'all'>>
}

export interface PayloadEventsPluginConfig {
  /**
   * Collections to broadcast events for.
   * Default: all collections + 'payload-jobs'
   */
  collections?: CollectionSlug[]
  /**
   * Event retention period in milliseconds.
   * Default: 3600000 (1 hour)
   */
  retentionMs?: number
  /**
   * Polling interval for SSE endpoint in milliseconds.
   * Default: 1000 (1 second)
   */
  pollIntervalMs?: number
  /**
   * Cleanup job interval in milliseconds.
   * Default: 300000 (5 minutes)
   */
  cleanupIntervalMs?: number
  /**
   * Disable plugin (keeps collection for schema consistency).
   * Default: false
   */
  disabled?: boolean
  /**
   * Admin panel configuration for events collection.
   * Default: { hidden: true, group: 'System' }
   */
  admin?: Partial<CollectionAdminOptions>
  /**
   * Event filtering configuration per user role.
   * Default: admin sees all, others see none
   */
  eventFilter?: EventFilterConfig
}

export interface SanitizedPayloadEventsConfig {
  collections: CollectionSlug[] | 'all'
  retentionMs: number
  pollIntervalMs: number
  cleanupIntervalMs: number
  disabled: boolean
  admin: Partial<CollectionAdminOptions>
  eventFilter: EventFilterConfig
}

export interface PayloadEvent {
  id: string
  name: string
  payload: Record<string, unknown>
  createdAt: string
  updatedAt: string
}

export type PayloadEventOperation = 'create' | 'update' | 'delete'

export type CRUDEventPayload = {
  collection: string
  operation: PayloadEventOperation
  documentId: string
  document: Record<string, unknown>
  [key: string]: unknown
}

export type SubscribeCallback = (event: PayloadEvent) => void

export type PayloadEventsStatus = 'connecting' | 'connected' | 'disconnected' | 'error'

export interface UsePayloadEventsReturn {
  subscribe: (eventNames: string[] | null, callback: SubscribeCallback) => () => void
  status: PayloadEventsStatus
  error: Error | null
}

export interface SSEProps {
  eventNames?: string[] | null
  enabled?: boolean
  children: (event: PayloadEvent | null, status: PayloadEventsStatus) => ReactNode
}
