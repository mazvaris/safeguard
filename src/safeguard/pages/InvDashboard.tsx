import { useSafeguardStore } from '../store'
import { CaseCard } from '../components/CaseCard'

export function InvDashboard() {
  const cases = useSafeguardStore((s) => s.cases)

  const assigned = cases.filter(
    (c) => c.status === 'UNDER_ENQUIRY' || c.status === 'AWAITING_OUTCOME'
  )

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-xl font-semibold">Investigator</h1>
      <section className="space-y-3">
        <h2 className="text-muted-foreground text-sm font-medium uppercase tracking-wide">
          Assigned / active enquiries
        </h2>
        {assigned.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No cases assigned. The Safeguarding Lead assigns cases after triage.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {assigned.map((c) => (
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
