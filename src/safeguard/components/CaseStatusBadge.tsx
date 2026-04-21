import { cn } from '@/lib/utils'

import type { CaseStatus } from '../types'

const STATUS_STYLES: Record<CaseStatus, string> = {
  LOGGED: 'bg-slate-100 text-slate-800 border-slate-200',
  TRIAGED: 'bg-blue-100 text-blue-900 border-blue-200',
  ESCALATED: 'bg-rose-100 text-rose-900 border-rose-200',
  REFERRED: 'bg-amber-100 text-amber-900 border-amber-200',
  UNDER_ENQUIRY: 'bg-violet-100 text-violet-900 border-violet-200',
  AWAITING_OUTCOME: 'bg-orange-100 text-orange-900 border-orange-200',
  CLOSED: 'bg-emerald-100 text-emerald-900 border-emerald-200',
}

const STATUS_LABEL: Record<CaseStatus, string> = {
  LOGGED: 'Logged',
  TRIAGED: 'Triaged',
  ESCALATED: 'Escalated',
  REFERRED: 'Referred',
  UNDER_ENQUIRY: 'Under enquiry',
  AWAITING_OUTCOME: 'Awaiting outcome',
  CLOSED: 'Closed',
}

export function CaseStatusBadge({ status, className }: { status: CaseStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold',
        STATUS_STYLES[status],
        className
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  )
}
