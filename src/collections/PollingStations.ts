import type { CollectionConfig } from 'payload'

export const PollingStations: CollectionConfig = {
  slug: 'polling-stations',
  admin: {
    useAsTitle: 'stationNumber',
  },
  fields: [
    {
      name: 'stationNumber',
      type: 'text',
      required: true,
    },
    {
      name: 'city',
      type: 'relationship',
      relationTo: 'cities',
      required: true,
    },
    {
      name: 'address',
      type: 'text',
      localized: true,
    },
    {
      name: 'locationName',
      type: 'text',
      localized: true,
    },
    {
      name: 'lat',
      type: 'number',
    },
    {
      name: 'lng',
      type: 'number',
    },
    {
      name: 'voterCount',
      type: 'number',
    },
    {
      name: 'committeeMembers',
      type: 'array',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
        },
        {
          name: 'role',
          type: 'text',
        },
      ],
    },
    {
      name: 'partyLists',
      type: 'array',
      fields: [
        {
          name: 'party',
          type: 'relationship',
          relationTo: 'parties',
          required: true,
        },
        {
          name: 'letter',
          type: 'text',
        },
      ],
    },
    {
      name: 'isTarget',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
}
