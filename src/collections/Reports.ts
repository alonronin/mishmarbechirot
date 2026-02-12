import type { CollectionConfig, Access } from 'payload'

const isAuthenticated: Access = ({ req: { user } }) => Boolean(user)

const isAdminOrHQ: Access = ({ req: { user } }) => {
  if (!user) return false
  return user.role === 'admin' || user.role === 'hq_operator'
}

export const Reports: CollectionConfig = {
  slug: 'reports',
  access: {
    create: isAuthenticated,
    read: isAuthenticated,
    update: isAdminOrHQ,
    delete: isAdminOrHQ,
  },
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
      index: true,
    },
    {
      name: 'pollingStation',
      type: 'relationship',
      relationTo: 'polling-stations',
      required: true,
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Arrival', value: 'arrival' },
        { label: 'Committee Check', value: 'committee_check' },
        { label: 'Inspection', value: 'inspection' },
        { label: 'Report to HQ', value: 'report_to_hq' },
        { label: 'Ballot Open', value: 'ballot_open' },
        { label: 'Ballot Close', value: 'ballot_close' },
        { label: 'Result Photo', value: 'result_photo' },
        { label: 'Results Entry', value: 'results_entry' },
        { label: 'Shift End', value: 'shift_end' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'In Progress', value: 'in_progress' },
        { label: 'Handled', value: 'handled' },
      ],
    },
    {
      name: 'urgency',
      type: 'select',
      options: [
        { label: 'Blue', value: 'blue' },
        { label: 'Yellow', value: 'yellow' },
        { label: 'Red', value: 'red' },
      ],
    },
    {
      name: 'category',
      type: 'text',
    },
    {
      name: 'title',
      type: 'text',
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'inspectionData',
      type: 'json',
    },
    {
      name: 'resultsData',
      type: 'json',
    },
    {
      name: 'tags',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'Urgent', value: 'urgent' },
        { label: 'Violence', value: 'violence' },
        { label: 'Irregularity', value: 'irregularity' },
        { label: 'Technical', value: 'technical' },
        { label: 'Legal', value: 'legal' },
      ],
    },
    {
      name: 'photos',
      type: 'array',
      fields: [
        {
          name: 'photo',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
      ],
    },
    {
      name: 'forwardedToRegional',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
}
