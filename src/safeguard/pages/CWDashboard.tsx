import { Link } from 'react-router-dom'

import { useSafeguardStore } from '../store'
import { CaseCard } from '../components/CaseCard'

export function CWDashboard() {
  const cases = useSafeguardStore((s) => s.cases)

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-semibold">Care Worker</h1>
        <Link
          to="/cases/new"
          className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex rounded-lg px-4 py-2 text-sm font-medium"
        >
          Raise a concern
        </Link>
      </div>
      <section className="space-y-3">
        <h2 className="text-muted-foreground text-sm font-medium uppercase tracking-wide">
          My submitted cases
        </h2>
        {cases.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No cases yet. Use &quot;Raise a concern&quot; to start Forms 1 and 2.
          </p>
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
