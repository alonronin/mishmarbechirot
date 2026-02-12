import type { CollectionConfig, Access } from 'payload'

const isAuthenticated: Access = ({ req: { user } }) => Boolean(user)

const isAdminOrHQ: Access = ({ req: { user } }) => {
  if (!user) return false
  return user.role === 'admin' || user.role === 'hq_operator'
}

export const Assignments: CollectionConfig = {
  slug: 'assignments',
  access: {
    create: isAdminOrHQ,
    read: isAuthenticated,
    update: isAdminOrHQ,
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
      name: 'pollingStation',
      type: 'relationship',
      relationTo: 'polling-stations',
      required: true,
      index: true,
    },
    {
      name: 'city',
      type: 'relationship',
      relationTo: 'cities',
      required: true,
    },
    {
      name: 'shift',
      type: 'select',
      required: true,
      options: [
        { label: 'Morning', value: 'morning' },
        { label: 'Evening', value: 'evening' },
        { label: 'Counting', value: 'counting' },
        { label: 'Double', value: 'double' },
      ],
    },
    {
      name: 'party',
      type: 'relationship',
      relationTo: 'parties',
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'active',
      index: true,
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Cancelled', value: 'cancelled' },
        { label: 'Completed', value: 'completed' },
      ],
    },
    {
      name: 'arrivedAt',
      type: 'date',
    },
    {
      name: 'shiftEndedAt',
      type: 'date',
    },
    {
      name: 'ageConfirmed',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
}
