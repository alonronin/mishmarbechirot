import { getPayload } from 'payload'
import config from '@/payload.config'
import { AssignmentLevelsForm } from './assignment-levels-form'

export default async function AssignmentLevelsPage() {
  const payload = await getPayload({ config: await config })
  const settings = await payload.findGlobal({ slug: 'election-settings' })
  const levels = settings.assignmentLevels ?? []

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Assignment Levels</h1>
      <AssignmentLevelsForm levels={levels} />
    </div>
  )
}
