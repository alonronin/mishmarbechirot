import type { CollectionConfig, Access } from 'payload'

const isAdmin: Access = ({ req: { user } }) => {
  return user?.role === 'admin'
}

const isAdminOrHQ: Access = ({ req: { user } }) => {
  if (!user) return false
  return user.role === 'admin' || user.role === 'hq_operator'
}

export const SMSLog: CollectionConfig = {
  slug: 'sms-log',
  admin: {
    useAsTitle: 'phone',
  },
  access: {
    create: isAdmin,
    read: isAdminOrHQ,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'phone',
      type: 'text',
      required: true,
      index: true,
      validate: (value: unknown) => {
        if (!value || typeof value !== 'string') return 'Phone is required'
        if (!/^0[2-9]\d{7,8}$/.test(value)) return 'Invalid Israeli phone number'
        return true
      },
    },
    {
      name: 'registrant',
      type: 'relationship',
      relationTo: 'registrants',
      index: true,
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
