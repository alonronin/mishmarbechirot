import type { CollectionConfig, Access } from 'payload'

const isAuthenticated: Access = ({ req: { user } }) => Boolean(user)

const isAdminOrHQ: Access = ({ req: { user } }) => {
  if (!user) return false
  return user.role === 'admin' || user.role === 'hq_operator'
}

export const Registrants: CollectionConfig = {
  slug: 'registrants',
  admin: {
    useAsTitle: 'lastName',
  },
  access: {
    create: isAdminOrHQ,
    read: isAuthenticated,
    update: isAdminOrHQ,
    delete: isAdminOrHQ,
  },
  fields: [
    {
      name: 'idNumber',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      validate: (value: unknown) => {
        if (!value || typeof value !== 'string') return 'ID number is required'
        if (!/^\d{9}$/.test(value)) return 'ID number must be exactly 9 digits'
        // Luhn-like check digit for Israeli ID
        let sum = 0
        for (let i = 0; i < 9; i++) {
          let digit = Number(value[i]) * ((i % 2) + 1)
          if (digit > 9) digit -= 9
          sum += digit
        }
        if (sum % 10 !== 0) return 'Invalid ID number check digit'
        return true
      },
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
      index: true,
      validate: (value: unknown) => {
        if (!value || typeof value !== 'string') return 'Phone is required'
        if (!/^0[2-9]\d{7,8}$/.test(value)) return 'Invalid Israeli phone number'
        return true
      },
    },
    {
      name: 'email',
      type: 'email',
      index: true,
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
