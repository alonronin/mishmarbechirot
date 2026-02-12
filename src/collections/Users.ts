import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: true,
  fields: [
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'hq_operator',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'HQ Operator', value: 'hq_operator' },
        { label: 'Regional Observer', value: 'regional_observer' },
        { label: 'Protocol Reviewer', value: 'protocol_reviewer' },
        { label: 'Telemarketer', value: 'telemarketer' },
      ],
    },
    {
      name: 'firstName',
      type: 'text',
    },
    {
      name: 'lastName',
      type: 'text',
    },
    {
      name: 'phone',
      type: 'text',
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
