'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { toast } from 'sonner'
import { updateRegistrantProfile, updateRegistrantStatus, deleteRegistrant } from '../actions'
import type { Registrant } from '@/payload-types'

export function RegistrantDetailForm({ registrant }: { registrant: Registrant }) {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handleProfileSubmit = (formData: FormData) => {
    startTransition(async () => {
      await updateRegistrantProfile(registrant.id, {
        firstName: formData.get('firstName') as string,
        lastName: formData.get('lastName') as string,
        phone: formData.get('phone') as string,
        email: (formData.get('email') as string) || undefined,
      })
      toast.success('Profile updated')
    })
  }

  const handleStatusChange = (status: string) => {
    startTransition(async () => {
      await updateRegistrantStatus(registrant.id, status as Registrant['status'])
      toast.success(`Status changed to ${status}`)
    })
  }

  const handleDelete = () => {
    startTransition(async () => {
      await deleteRegistrant(registrant.id)
      toast.success('Registrant deleted')
      router.push('/management/registrants')
    })
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleProfileSubmit} className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="firstName">First Name</Label>
              <Input id="firstName" name="firstName" defaultValue={registrant.firstName} />
            </div>
            <div>
              <Label htmlFor="lastName">Last Name</Label>
              <Input id="lastName" name="lastName" defaultValue={registrant.lastName} />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" name="phone" defaultValue={registrant.phone} />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" defaultValue={registrant.email || ''} />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Status</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-4">
          <Select
            defaultValue={registrant.status}
            onValueChange={handleStatusChange}
            disabled={isPending}
          >
            <SelectTrigger className="w-48" aria-label="Registrant status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending_sms">Pending SMS</SelectItem>
              <SelectItem value="verified">Verified</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="frozen">Frozen</SelectItem>
              <SelectItem value="cannot">Cannot</SelectItem>
              <SelectItem value="review">Review</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Button onClick={() => handleStatusChange('approved')} disabled={isPending}>
            {isPending ? 'Updating...' : 'Approve'}
          </Button>
          <Button
            variant="secondary"
            onClick={() => handleStatusChange('frozen')}
            disabled={isPending}
          >
            {isPending ? 'Updating...' : 'Freeze'}
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" disabled={isPending}>
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Registrant</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete {registrant.firstName} {registrant.lastName}? This
                  action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={handleDelete}>
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  )
}
