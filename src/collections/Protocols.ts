import type { CollectionConfig } from 'payload'

export const Protocols: CollectionConfig = {
  slug: 'protocols',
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
