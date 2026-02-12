import type { CollectionConfig } from 'payload'

export const TelemarketingCards: CollectionConfig = {
  slug: 'telemarketing-cards',
  fields: [
    {
      name: 'registrant',
      type: 'relationship',
      relationTo: 'registrants',
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Callback', value: 'callback' },
        { label: 'Completed', value: 'completed' },
        { label: 'Unreachable', value: 'unreachable' },
      ],
    },
    {
      name: 'lockedBy',
      type: 'relationship',
      relationTo: 'users',
    },
    {
      name: 'lockedAt',
      type: 'date',
    },
    {
      name: 'callHistory',
      type: 'array',
      fields: [
        {
          name: 'calledAt',
          type: 'date',
          required: true,
        },
        {
          name: 'duration',
          type: 'number',
        },
        {
          name: 'outcome',
          type: 'text',
        },
        {
          name: 'notes',
          type: 'textarea',
        },
      ],
    },
  ],
}
