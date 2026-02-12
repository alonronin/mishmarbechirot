'use client'

import { useTransition } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import { toggleCityBlocked } from './actions'
import type { City } from '@/payload-types'

export function BlockedCitiesList({ cities }: { cities: City[] }) {
  const [isPending, startTransition] = useTransition()

  const handleToggle = (cityId: string, checked: boolean) => {
    startTransition(async () => {
      await toggleCityBlocked(cityId, checked)
      toast.success(checked ? 'City blocked' : 'City unblocked')
    })
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Code</TableHead>
          <TableHead>Importance</TableHead>
          <TableHead>Blocked</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {cities.map((city) => (
          <TableRow key={city.id}>
            <TableCell className="font-medium">{city.name}</TableCell>
            <TableCell>{city.code}</TableCell>
            <TableCell className="capitalize">{city.importance || 'N/A'}</TableCell>
            <TableCell>
              <Switch
                checked={city.isBlocked ?? false}
                onCheckedChange={(checked) => handleToggle(city.id, checked)}
                disabled={isPending}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
