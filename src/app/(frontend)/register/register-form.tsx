'use client'

import { useActionState, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CityCombobox, type CityOption } from '@/components/forms/city-combobox'
import { createRegistrant, type RegisterState } from './actions'

const initialState: RegisterState = { success: false }

const currentYear = new Date().getFullYear()
const birthYears = Array.from({ length: currentYear - 1905 - 17 }, (_, i) => 2008 - i)

export function RegisterForm({ cities }: { cities: CityOption[] }) {
  const router = useRouter()
  const [state, formAction, isPending] = useActionState(createRegistrant, initialState)
  const [selectedCity, setSelectedCity] = useState('')

  useEffect(() => {
    if (state.success && state.personalToken) {
      toast.success('Registration successful!')
      router.push(`/m/${state.personalToken}`)
    }
    if (state.error) {
      toast.error(state.error)
    }
  }, [state.success, state.personalToken, state.error, router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Registration</CardTitle>
          <CardDescription>Sign up as an election observer volunteer.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="flex flex-col gap-4">
            {state.error && <p className="text-sm text-destructive">{state.error}</p>}

            <div className="flex flex-col gap-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input id="firstName" name="firstName" required dir="rtl" />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input id="lastName" name="lastName" required dir="rtl" />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="birthYear">Birth Year</Label>
              <Select name="birthYear" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select year..." />
                </SelectTrigger>
                <SelectContent>
                  {birthYears.map((year) => (
                    <SelectItem key={year} value={String(year)}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" name="phone" type="tel" required dir="ltr" />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email (optional)</Label>
              <Input id="email" name="email" type="email" dir="ltr" />
            </div>

            <div className="flex flex-col gap-2">
              <Label>City of Residence</Label>
              <CityCombobox
                cities={cities}
                value={selectedCity}
                onChange={setSelectedCity}
                name="residenceCity"
              />
            </div>

            <Button type="submit" disabled={isPending} className="w-full">
              {isPending ? 'Registering...' : 'Register'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
