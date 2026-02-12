import type { CollectionConfig, Access } from 'payload'

const isAuthenticated: Access = ({ req: { user } }) => Boolean(user)

const isAdminOrHQ: Access = ({ req: { user } }) => {
  if (!user) return false
  return user.role === 'admin' || user.role === 'hq_operator'
}

export const TelemarketingCards: CollectionConfig = {
  slug: 'telemarketing-cards',
  access: {
    create: isAdminOrHQ,
    read: isAuthenticated,
    update: isAuthenticated,
    delete: isAdminOrHQ,
  },
  fields: [
    {
      name: 'registrant',
      type: 'relationship',
      relationTo: 'registrants',
      required: true,
      index: true,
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
