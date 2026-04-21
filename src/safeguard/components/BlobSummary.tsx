import type { FormBlob } from '../types'

function formatVal(v: string | string[]): string {
  if (Array.isArray(v)) return v.length ? v.join(', ') : '—'
  const s = String(v ?? '').trim()
  return s || '—'
}

export function BlobSummary({ data, title }: { data?: FormBlob; title?: string }) {
  if (!data || Object.keys(data).length === 0) {
    return <p className="text-muted-foreground text-sm">No data recorded.</p>
  }
  const entries = Object.entries(data).filter(([, v]) => {
    if (Array.isArray(v)) return v.length > 0
    return String(v ?? '').trim() !== ''
  })
  return (
    <div className="space-y-3">
      {title && <h3 className="text-sm font-semibold">{title}</h3>}
      <dl className="grid gap-3 sm:grid-cols-1">
        {entries.map(([k, v]) => (
          <div key={k} className="rounded-lg border border-border bg-card px-3 py-2">
            <dt className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{k.replace(/^s\d+_/,'')}</dt>
            <dd className="text-foreground mt-1 whitespace-pre-wrap text-sm">{formatVal(v)}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
