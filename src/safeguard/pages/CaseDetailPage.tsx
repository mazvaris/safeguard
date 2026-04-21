import { useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import Form3Triage from '@safeguard-app/forms/Form3Triage'
import Form4Investigation from '@safeguard-app/forms/Form4Investigation'
import Form5Closure from '@safeguard-app/forms/Form5Closure'

import { BlobSummary } from '../components/BlobSummary'
import { BodyMapViewer } from '../components/BodyMapEditor'
import { CaseStatusBadge } from '../components/CaseStatusBadge'
import { useSafeguardStore } from '../store'
import type { FormBlob, Role } from '../types'
import { cn } from '@/lib/utils'

type TabId =
  | 'overview'
  | 'concern'
  | 'triage'
  | 'investigation'
  | 'closure'
  | 'evidence'
  | 'audit'

function tabsForRole(role: Role): TabId[] {
  switch (role) {
    case 'Care Worker':
      return ['overview', 'concern']
    case 'Duty Manager':
      return ['overview', 'concern', 'triage']
    case 'Investigator':
      return ['overview', 'concern', 'triage', 'investigation', 'evidence']
    case 'Safeguarding Lead':
      return ['overview', 'concern', 'triage', 'investigation', 'closure', 'evidence', 'audit']
    default:
      return ['overview']
  }
}

const TAB_LABEL: Record<TabId, string> = {
  overview: 'Overview',
  concern: 'Concern',
  triage: 'Triage',
  investigation: 'Investigation',
  closure: 'Closure',
  evidence: 'Evidence',
  audit: 'Audit log',
}

export function CaseDetailPage() {
  const { id } = useParams()
  const caseId = id ? decodeURIComponent(id) : ''
  const activeRole = useSafeguardStore((s) => s.activeRole)
  const cases = useSafeguardStore((s) => s.cases)
  const assignInvestigator = useSafeguardStore((s) => s.assignInvestigator)
  const updateCaseForm3 = useSafeguardStore((s) => s.updateCaseForm3)
  const updateCaseForm4 = useSafeguardStore((s) => s.updateCaseForm4)
  const updateCaseForm5 = useSafeguardStore((s) => s.updateCaseForm5)
  const addEvidence = useSafeguardStore((s) => s.addEvidence)
  const removeEvidence = useSafeguardStore((s) => s.removeEvidence)

  const c = cases.find((x) => x.id === caseId)
  const visibleTabs = useMemo(() => tabsForRole(activeRole), [activeRole])
  const [tab, setTab] = useState<TabId>('overview')
  const fileRef = useRef<HTMLInputElement>(null)

  if (!c) {
    return (
      <div className="text-center">
        <p className="text-muted-foreground">Case not found.</p>
        <Link to="/" className="text-primary mt-2 inline-block text-sm underline">
          Home
        </Link>
      </div>
    )
  }

  const managerBlocked = c.restrictedFromManager && activeRole === 'Duty Manager'
  const canTriage =
    activeRole === 'Duty Manager' && c.status === 'LOGGED' && !c.restrictedFromManager
  const canInvestigate = activeRole === 'Investigator' && c.status === 'UNDER_ENQUIRY'
  const canClose = activeRole === 'Safeguarding Lead' && c.status === 'AWAITING_OUTCOME'
  const canAssign =
    activeRole === 'Safeguarding Lead' &&
    (c.status === 'TRIAGED' || c.status === 'ESCALATED' || c.status === 'REFERRED')

  const onEvidencePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '')
      addEvidence(c.id, {
        name: file.name,
        dataUrl,
        uploadedBy: activeRole,
        uploadedAt: new Date().toISOString(),
      })
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-muted-foreground font-mono text-sm">{c.id}</p>
          <h1 className="text-xl font-semibold">
            {c.serviceUserInitials} · {c.locationLabel}
          </h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <CaseStatusBadge status={c.status} />
            {c.restrictedFromManager && (
              <span className="bg-amber-100 text-amber-900 rounded-md px-2 py-0.5 text-xs font-medium">
                Management pathway
              </span>
            )}
          </div>
        </div>
        <Link to="/" className="text-muted-foreground text-sm hover:underline">
          Change role
        </Link>
      </div>

      {managerBlocked && (
        <p className="border-destructive/40 bg-destructive/5 text-destructive rounded-lg border px-4 py-3 text-sm">
          This concern is restricted from duty manager routing (management allegation). A safeguarding
          lead will pick this up.
        </p>
      )}

      <div className="flex flex-wrap gap-2 border-b pb-2">
        {visibleTabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm font-medium',
              tab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
            )}
          >
            {TAB_LABEL[t]}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="border-border bg-card space-y-4 rounded-xl border p-6">
          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground text-xs uppercase">Created</dt>
              <dd className="text-sm">{new Date(c.createdAt).toLocaleString()}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-xs uppercase">Updated</dt>
              <dd className="text-sm">{new Date(c.updatedAt).toLocaleString()}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-xs uppercase">Categories</dt>
              <dd className="text-sm">{c.category.length ? c.category.join(', ') : '—'}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-xs uppercase">Investigator (simulated)</dt>
              <dd className="text-sm">{c.assignedInvestigatorRole}</dd>
            </div>
          </dl>
          {canAssign && (
            <button
              type="button"
              className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium"
              onClick={() => assignInvestigator(c.id)}
            >
              Assign investigator & move to under enquiry
            </button>
          )}
        </div>
      )}

      {tab === 'concern' && (
        <div className="space-y-6">
          <BlobSummary data={c.form1 as FormBlob | undefined} title="Form 1 — Initial concern" />
          <BlobSummary data={c.form2 as FormBlob | undefined} title="Form 2 — Consent & communication" />
          <div className="border-border bg-card rounded-xl border p-6">
            <h3 className="mb-3 font-semibold">Body map</h3>
            <BodyMapViewer marks={c.bodyMapAnnotations} />
          </div>
        </div>
      )}

      {tab === 'triage' && (
        <div>
          {canTriage ? (
            <div className="-mx-4 min-h-[60vh] md:mx-0">
              <Form3Triage
                initialData={(c.form3 ?? {}) as Record<string, string | string[]>}
                onSubmitComplete={(data) => {
                  updateCaseForm3(c.id, data as FormBlob)
                }}
              />
            </div>
          ) : (
            <BlobSummary data={c.form3} title="Form 3 — Triage (read-only)" />
          )}
        </div>
      )}

      {tab === 'investigation' && (
        <div>
          {canInvestigate ? (
            <div className="-mx-4 min-h-[60vh] md:mx-0">
              <Form4Investigation
                initialData={(c.form4 ?? {}) as Record<string, string | string[]>}
                onSubmitComplete={(data) => {
                  updateCaseForm4(c.id, data as FormBlob)
                }}
              />
            </div>
          ) : (
            <BlobSummary data={c.form4} title="Form 4 — Investigation (read-only)" />
          )}
        </div>
      )}

      {tab === 'closure' && (
        <div>
          {canClose ? (
            <div className="-mx-4 min-h-[60vh] md:mx-0">
              <Form5Closure
                initialData={(c.form5 ?? {}) as Record<string, string | string[]>}
                onSubmitComplete={(data) => {
                  updateCaseForm5(c.id, data as FormBlob)
                }}
              />
            </div>
          ) : (
            <BlobSummary data={c.form5} title="Form 5 — Closure (read-only)" />
          )}
        </div>
      )}

      {tab === 'evidence' && (
        <div className="border-border bg-card space-y-4 rounded-xl border p-6">
          <h3 className="font-semibold">Evidence</h3>
          {((activeRole === 'Investigator' &&
            (c.status === 'UNDER_ENQUIRY' || c.status === 'AWAITING_OUTCOME')) ||
            (activeRole === 'Safeguarding Lead' && c.status !== 'CLOSED')) && (
            <div>
              <input ref={fileRef} type="file" className="hidden" onChange={onEvidencePick} />
              <button
                type="button"
                className="bg-secondary text-secondary-foreground rounded-lg px-4 py-2 text-sm font-medium"
                onClick={() => fileRef.current?.click()}
              >
                Upload file
              </button>
            </div>
          )}
          {c.evidenceFiles.length === 0 ? (
            <p className="text-muted-foreground text-sm">No files uploaded.</p>
          ) : (
            <ul className="space-y-3">
              {c.evidenceFiles.map((f) => (
                <li
                  key={f.id}
                  className="border-border flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm"
                >
                  <a href={f.dataUrl} download={f.name} className="text-primary font-medium underline">
                    {f.name}
                  </a>
                  <span className="text-muted-foreground text-xs">
                    {f.uploadedBy} · {new Date(f.uploadedAt).toLocaleString()}
                  </span>
                  {activeRole === 'Safeguarding Lead' && (
                    <button
                      type="button"
                      className="text-destructive text-xs"
                      onClick={() => removeEvidence(c.id, f.id)}
                    >
                      Delete
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === 'audit' && activeRole === 'Safeguarding Lead' && (
        <ul className="border-border bg-card divide-border max-h-[480px] divide-y overflow-auto rounded-xl border">
          {c.auditLog.length === 0 ? (
            <li className="text-muted-foreground p-4 text-sm">No entries.</li>
          ) : (
            [...c.auditLog].reverse().map((a, i) => (
              <li key={`${a.at}-${i}`} className="p-4 text-sm">
                <p className="text-muted-foreground text-xs">
                  {new Date(a.at).toLocaleString()} · {a.by}
                </p>
                <p className="mt-1 font-medium">{a.action}</p>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  )
}
