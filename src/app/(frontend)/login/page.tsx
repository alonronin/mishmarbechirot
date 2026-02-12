import { redirect } from 'next/navigation'
import type { Metadata } from 'next'

import { getCurrentUser } from './actions'
import { LoginForm } from './login-form'

export const metadata: Metadata = { title: 'התחברות' }

type Props = {
  searchParams: Promise<{ redirectTo?: string }>
}

export default async function LoginPage({ searchParams }: Props) {
  const user = await getCurrentUser()
  const { redirectTo } = await searchParams

  if (user) {
    redirect(redirectTo || '/')
  }

  return <LoginForm redirectTo={redirectTo} />
}
