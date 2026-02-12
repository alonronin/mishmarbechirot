import type { CollectionConfig } from 'payload'

export const Registrants: CollectionConfig = {
  slug: 'registrants',
  admin: {
    useAsTitle: 'lastName',
  },
  fields: [
    {
      name: 'idNumber',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'firstName',
      type: 'text',
      required: true,
    },
    {
      name: 'lastName',
      type: 'text',
      required: true,
    },
    {
      name: 'birthYear',
      type: 'number',
      required: true,
    },
    {
      name: 'phone',
      type: 'text',
      required: true,
    },
    {
      name: 'email',
      type: 'email',
    },
    {
      name: 'residenceCity',
      type: 'relationship',
      relationTo: 'cities',
    },
    {
      name: 'personalToken',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending_sms',
      options: [
        { label: 'Pending SMS', value: 'pending_sms' },
        { label: 'Verified', value: 'verified' },
        { label: 'Approved', value: 'approved' },
        { label: 'Frozen', value: 'frozen' },
        { label: 'Cannot', value: 'cannot' },
        { label: 'Review', value: 'review' },
      ],
    },
    {
      name: 'smsVerified',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'idVerified',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'locale',
      type: 'select',
      defaultValue: 'he',
      options: [
        { label: 'Hebrew', value: 'he' },
        { label: 'Arabic', value: 'ar' },
        { label: 'Russian', value: 'ru' },
        { label: 'English', value: 'en' },
      ],
    },
  ],
}
