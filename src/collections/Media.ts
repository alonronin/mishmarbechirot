import type { CollectionConfig, Access } from 'payload'

const isAuthenticated: Access = ({ req: { user } }) => Boolean(user)

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    create: isAuthenticated,
    read: () => true,
    update: isAuthenticated,
    delete: isAuthenticated,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  upload: true,
}
