'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
import { bulkUpdateStatus } from './actions'
import type { Registrant, City } from '@/payload-types'

const statusVariant: Record<
  Registrant['status'],
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  pending_sms: 'outline',
  verified: 'secondary',
  approved: 'default',
  frozen: 'destructive',
  cannot: 'destructive',
  review: 'outline',
}

export function RegistrantTable({ registrants }: { registrants: Registrant[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [isPending, startTransition] = useTransition()

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    if (selected.size === registrants.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(registrants.map((r) => r.id)))
    }
  }

  const handleBulk = (status: Registrant['status']) => {
    startTransition(async () => {
      await bulkUpdateStatus(Array.from(selected), status)
      toast.success(`${selected.size} registrants updated to ${status}`)
      setSelected(new Set())
    })
  }

  return (
    <div>
      {selected.size > 0 && (
        <div className="mb-4 flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{selected.size} selected</span>
          <Button size="sm" onClick={() => handleBulk('approved')} disabled={isPending}>
            {isPending ? 'Updating...' : 'Approve'}
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="sm" variant="destructive" disabled={isPending}>
                Freeze
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Freeze Registrants</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to freeze {selected.size} registrant(s)? They will not be
                  able to participate until unfrozen.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={() => handleBulk('frozen')}>
                  Freeze
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Checkbox
                checked={selected.size === registrants.length && registrants.length > 0}
                onCheckedChange={toggleAll}
                aria-label="Select all registrants"
              />
            </TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>City</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Registered</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {registrants.map((r) => (
            <TableRow key={r.id}>
              <TableCell>
                <Checkbox
                  checked={selected.has(r.id)}
                  onCheckedChange={() => toggleSelect(r.id)}
                  aria-label={`Select ${r.firstName} ${r.lastName}`}
                />
              </TableCell>
              <TableCell>
                <Link
                  href={`/management/registrants/${r.id}`}
                  className="font-medium hover:underline"
                >
                  {r.firstName} {r.lastName}
                </Link>
              </TableCell>
              <TableCell>{r.phone}</TableCell>
              <TableCell>
                {r.residenceCity && typeof r.residenceCity !== 'string'
                  ? (r.residenceCity as City).name
                  : '-'}
              </TableCell>
              <TableCell>
                <Badge variant={statusVariant[r.status]}>{r.status.replace('_', ' ')}</Badge>
              </TableCell>
              <TableCell>{new Date(r.createdAt).toLocaleDateString()}</TableCell>
            </TableRow>
          ))}
          {registrants.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground">
                No registrants found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
