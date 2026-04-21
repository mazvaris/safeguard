import { Link, useParams } from 'react-router-dom'

export function CaseConfirmationPage() {
  const { id } = useParams()
  const caseId = id ? decodeURIComponent(id) : ''

  return (
    <div className="mx-auto max-w-lg space-y-6 text-center">
      <div className="border-border bg-card rounded-xl border p-8">
        <h1 className="text-xl font-semibold">Concern submitted</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Reference <span className="text-foreground font-mono font-medium">{caseId}</span> has been
          logged. The duty manager has been notified in-app.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link
            to={`/cases/${encodeURIComponent(caseId)}`}
            className="bg-primary text-primary-foreground inline-flex justify-center rounded-lg px-4 py-2 text-sm font-medium"
          >
            View case
          </Link>
          <Link
            to="/cw/dashboard"
            className="border-border inline-flex justify-center rounded-lg border px-4 py-2 text-sm"
          >
            Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
