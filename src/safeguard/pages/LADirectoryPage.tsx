import { useMemo, useState } from 'react'

import { useSafeguardStore } from '../store'

export function LADirectoryPage() {
  const laContacts = useSafeguardStore((s) => s.laContacts)
  const [q, setQ] = useState('')

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return laContacts
    return laContacts.filter(
      (c) =>
        c.name.toLowerCase().includes(s) ||
        c.borough.toLowerCase().includes(s) ||
        c.email.toLowerCase().includes(s)
    )
  }, [laContacts, q])

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-xl font-semibold">Local authority directory</h1>
      <p className="text-muted-foreground text-sm">
        Sample contacts for demonstration. No live directory integration.
      </p>
      <input
        className="border-input bg-background w-full max-w-md rounded-md border px-3 py-2 text-sm"
        placeholder="Search by name or borough…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <ul className="divide-border border-border divide-y rounded-xl border">
        {filtered.map((c) => (
          <li key={c.id} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">{c.name}</p>
              <p className="text-muted-foreground text-sm">{c.borough}</p>
            </div>
            <div className="text-muted-foreground text-sm">
              <p>{c.phone}</p>
              <a href={`mailto:${c.email}`} className="text-primary underline">
                {c.email}
              </a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
