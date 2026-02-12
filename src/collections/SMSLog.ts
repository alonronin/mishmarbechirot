import type { CollectionConfig } from 'payload'

export const SMSLog: CollectionConfig = {
  slug: 'sms-log',
  admin: {
    useAsTitle: 'phone',
  },
  fields: [
    {
      name: 'phone',
      type: 'text',
      required: true,
    },
    {
      name: 'registrant',
      type: 'relationship',
      relationTo: 'registrants',
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Verification', value: 'verification' },
        { label: 'Assignment', value: 'assignment' },
        { label: 'HQ Reply', value: 'hq_reply' },
        { label: 'General', value: 'general' },
      ],
    },
    {
      name: 'content',
      type: 'text',
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Sent', value: 'sent' },
        { label: 'Failed', value: 'failed' },
      ],
    },
    {
      name: 'providerMessageId',
      type: 'text',
    },
  ],
}
