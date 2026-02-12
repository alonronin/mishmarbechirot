import type { CollectionConfig } from 'payload'

export const HQMessages: CollectionConfig = {
  slug: 'hq-messages',
  fields: [
    {
      name: 'assignment',
      type: 'relationship',
      relationTo: 'assignments',
    },
    {
      name: 'registrant',
      type: 'relationship',
      relationTo: 'registrants',
      required: true,
    },
    {
      name: 'direction',
      type: 'select',
      required: true,
      options: [
        { label: 'To Observer', value: 'to_observer' },
        { label: 'From Observer', value: 'from_observer' },
      ],
    },
    {
      name: 'content',
      type: 'textarea',
      required: true,
    },
    {
      name: 'questionType',
      type: 'text',
    },
    {
      name: 'choices',
      type: 'array',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'answer',
      type: 'text',
    },
    {
      name: 'isRead',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'sentBy',
      type: 'relationship',
      relationTo: 'users',
    },
    {
      name: 'smsSent',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
}
