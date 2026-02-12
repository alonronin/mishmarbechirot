import { redirect } from 'next/navigation'

export default async function AssignmentPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  redirect(`/m/${token}/assignment/step-1`)
}
