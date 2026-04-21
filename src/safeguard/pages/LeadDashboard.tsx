import { differenceInHours, parseISO } from 'date-fns'

import { useSafeguardStore } from '../store'
import type { Case } from '../types'
import { CaseCard } from '../components/CaseCard'
import { CaseStatusBadge } from '../components/CaseStatusBadge'

function isOverdue(c: Case): boolean {
  const created = parseISO(c.createdAt)
  const h = differenceInHours(new Date(), created)
  if (c.status === 'LOGGED' && h >= 24) return true
  if (c.status === 'TRIAGED' && h >= 48) return true
  return false
}

export function LeadDashboard() {
  const cases = useSafeguardStore((s) => s.cases)

  const counts = cases.reduce(
    (acc, c) => {
      if (c.status !== 'CLOSED') acc.open += 1
      if (c.status === 'TRIAGED' || c.status === 'ESCALATED' || c.status === 'REFERRED') acc.triage += 1
      if (c.status === 'AWAITING_OUTCOME') acc.awaiting += 1
      if (c.status === 'CLOSED') acc.closed += 1
      return acc
    },
    { open: 0, triage: 0, awaiting: 0, closed: 0 }
  )

  const overdue = cases.filter(isOverdue)

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <h1 className="text-xl font-semibold">Safeguarding Lead</h1>

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="border-border bg-card rounded-xl border p-4">
          <p className="text-muted-foreground text-xs uppercase">Open</p>
          <p className="text-2xl font-semibold">{counts.open}</p>
        </div>
        <div className="border-border bg-card rounded-xl border p-4">
          <p className="text-muted-foreground text-xs uppercase">Post-triage</p>
          <p className="text-2xl font-semibold">{counts.triage}</p>
        </div>
        <div className="border-border bg-card rounded-xl border p-4">
          <p className="text-muted-foreground text-xs uppercase">Awaiting outcome</p>
          <p className="text-2xl font-semibold">{counts.awaiting}</p>
        </div>
        <div className="border-border bg-card rounded-xl border p-4">
          <p className="text-muted-foreground text-xs uppercase">Closed</p>
          <p className="text-2xl font-semibold">{counts.closed}</p>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Overdue attention</h2>
        {overdue.length === 0 ? (
          <p className="text-muted-foreground text-sm">No overdue cases by SLA rules.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {overdue.map((c) => (
              <li
                key={c.id}
                className="border-destructive/40 flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3"
              >
                <span className="font-mono text-sm">{c.id}</span>
                <CaseStatusBadge status={c.status} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-muted-foreground text-sm font-medium uppercase tracking-wide">
          All cases
        </h2>
        {cases.length === 0 ? (
          <p className="text-muted-foreground text-sm">No cases in the system.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {cases.map((c) => (
              <li key={c.id}>
                <CaseCard c={c} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
