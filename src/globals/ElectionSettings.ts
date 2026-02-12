import type { GlobalConfig, Access } from 'payload'

const isAdmin: Access = ({ req: { user } }) => {
  return user?.role === 'admin'
}

export const ElectionSettings: GlobalConfig = {
  slug: 'election-settings',
  access: {
    read: () => true,
    update: isAdmin,
  },
  fields: [
    {
      name: 'electionDate',
      type: 'date',
    },
    {
      name: 'assignmentOpen',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'countingShiftEnabled',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'shiftTimes',
      type: 'group',
      fields: [
        { name: 'morningStart', type: 'text', defaultValue: '06:30' },
        { name: 'morningEnd', type: 'text', defaultValue: '14:00' },
        { name: 'eveningStart', type: 'text', defaultValue: '14:00' },
        { name: 'eveningEnd', type: 'text', defaultValue: '22:00' },
        { name: 'countingStart', type: 'text', defaultValue: '22:00' },
      ],
    },
    {
      name: 'assignmentLevels',
      type: 'array',
      fields: [
        {
          name: 'importance',
          type: 'select',
          required: true,
          options: [
            { label: 'Critical', value: 'critical' },
            { label: 'High', value: 'high' },
            { label: 'Medium', value: 'medium' },
            { label: 'Low', value: 'low' },
          ],
        },
        {
          name: 'maxObservers',
          type: 'number',
          required: true,
        },
      ],
    },
    {
      name: 'trainingVideos',
      type: 'array',
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
          localized: true,
        },
        {
          name: 'url',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'faqItems',
      type: 'array',
      fields: [
        {
          name: 'question',
          type: 'text',
          required: true,
          localized: true,
        },
        {
          name: 'answer',
          type: 'textarea',
          required: true,
          localized: true,
        },
      ],
    },
    {
      name: 'socialLinks',
      type: 'group',
      fields: [
        { name: 'facebook', type: 'text' },
        { name: 'twitter', type: 'text' },
        { name: 'telegram', type: 'text' },
        { name: 'whatsapp', type: 'text' },
      ],
    },
  ],
}
