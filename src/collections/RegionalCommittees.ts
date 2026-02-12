import type { CollectionConfig } from 'payload'

export const RegionalCommittees: CollectionConfig = {
  slug: 'regional-committees',
  admin: {
    useAsTitle: 'name',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'code',
      type: 'text',
      required: true,
      unique: true,
    },
  ],
}
