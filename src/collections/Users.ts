import type { CollectionConfig, Access, FieldAccess } from 'payload'

const isAdmin: Access = ({ req: { user } }) => {
  return user?.role === 'admin'
}

const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (user.role === 'admin') return true
  return { id: { equals: user.id } }
}

const adminOnlyField: FieldAccess = ({ req: { user } }) => {
  return user?.role === 'admin'
}

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: {
    tokenExpiration: 7200,
    maxLoginAttempts: 5,
    lockTime: 600000,
  },
  access: {
    create: isAdmin,
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isAdmin,
    admin: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'hq_operator',
      saveToJWT: true,
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'HQ Operator', value: 'hq_operator' },
        { label: 'Regional Observer', value: 'regional_observer' },
        { label: 'Protocol Reviewer', value: 'protocol_reviewer' },
        { label: 'Telemarketer', value: 'telemarketer' },
      ],
      access: {
        update: adminOnlyField,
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
      name: 'phone',
      type: 'text',
      validate: (value: unknown) => {
        if (!value) return true
        if (typeof value !== 'string') return 'Phone must be a string'
        if (!/^0[2-9]\d{7,8}$/.test(value)) return 'Invalid Israeli phone number'
        return true
      },
    },
    {
      name: 'assignedRegionalCommittee',
      type: 'relationship',
      relationTo: 'regional-committees',
    },
    {
      name: 'assignedCities',
      type: 'relationship',
      relationTo: 'cities',
      hasMany: true,
    },
  ],
}
