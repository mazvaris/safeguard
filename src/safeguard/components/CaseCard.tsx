import { Link } from 'react-router-dom'
import { differenceInCalendarDays, parseISO } from 'date-fns'

import { cn } from '@/lib/utils'

import type { Case } from '../types'
import { CaseStatusBadge } from './CaseStatusBadge'

export function CaseCard({ c, className }: { c: Case; className?: string }) {
  const days = differenceInCalendarDays(new Date(), parseISO(c.createdAt))
  return (
    <Link
      to={`/cases/${encodeURIComponent(c.id)}`}
      className={cn(
        'border-border bg-card hover:bg-muted/40 block rounded-xl border p-4 transition-colors',
        className
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono text-sm font-semibold">{c.id}</p>
          <p className="text-muted-foreground text-sm">
            {c.serviceUserInitials} · {c.locationLabel}
          </p>
        </div>
        <CaseStatusBadge status={c.status} />
      </div>
      <div className="mt-3 flex flex-wrap gap-1">
        {c.category.slice(0, 4).map((cat) => (
          <span
            key={cat}
            className="bg-muted text-muted-foreground rounded-md px-2 py-0.5 text-xs"
          >
            {cat}
          </span>
        ))}
      </div>
      <p className="text-muted-foreground mt-2 text-xs">Day {days} since logged</p>
    </Link>
  )
}
