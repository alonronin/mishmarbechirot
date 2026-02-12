import type { CollectionConfig, Access } from 'payload'

const isAuthenticated: Access = ({ req: { user } }) => Boolean(user)

const isAdminOrProtocolReviewer: Access = ({ req: { user } }) => {
  if (!user) return false
  return user.role === 'admin' || user.role === 'protocol_reviewer'
}

export const Protocols: CollectionConfig = {
  slug: 'protocols',
  access: {
    create: isAdminOrProtocolReviewer,
    read: isAuthenticated,
    update: isAdminOrProtocolReviewer,
    delete: isAdminOrProtocolReviewer,
  },
  fields: [
    {
      name: 'pollingStation',
      type: 'relationship',
      relationTo: 'polling-stations',
      required: true,
    },
    {
      name: 'city',
      type: 'relationship',
      relationTo: 'cities',
      required: true,
    },
    {
      name: 'scannedImages',
      type: 'array',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'In Review', value: 'in_review' },
        { label: 'Reviewed', value: 'reviewed' },
        { label: 'Has Discrepancy', value: 'has_discrepancy' },
      ],
    },
    {
      name: 'assignedReviewer',
      type: 'relationship',
      relationTo: 'users',
    },
    {
      name: 'voteData',
      type: 'json',
    },
    {
      name: 'notes',
      type: 'textarea',
    },
    {
      name: 'scanIssue',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
}
