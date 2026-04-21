import { useSafeguardStore } from '../store'
import { CaseCard } from '../components/CaseCard'

export function MgrDashboard() {
  const cases = useSafeguardStore((s) => s.cases)
  const managerLocation = useSafeguardStore((s) => s.managerLocation)

  const atLocation = cases.filter((c) => c.locationLabel === managerLocation)
  const needsTriage = atLocation.filter(
    (c) => c.status === 'LOGGED' && !c.restrictedFromManager
  )
  const other = atLocation.filter((c) => c.status !== 'LOGGED' || c.restrictedFromManager)

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-xl font-semibold">Duty Manager</h1>
        <p className="text-muted-foreground text-sm">Location filter: {managerLocation}</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Needs triage (logged)</h2>
        {needsTriage.length === 0 ? (
          <p className="text-muted-foreground text-sm">No cases waiting for triage.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {needsTriage.map((c) => (
              <li key={c.id}>
                <CaseCard c={c} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">All cases at this location</h2>
        {other.length === 0 ? (
          <p className="text-muted-foreground text-sm">No other cases.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {other.map((c) => (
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
