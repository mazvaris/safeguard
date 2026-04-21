import { useState } from 'react'

import type { BodyMapMark } from '../types'

const REGIONS = [
  { id: 'head', label: 'Head' },
  { id: 'chest', label: 'Chest' },
  { id: 'abdomen', label: 'Abdomen' },
  { id: 'arm-l', label: 'Arm (L)' },
  { id: 'arm-r', label: 'Arm (R)' },
  { id: 'leg-l', label: 'Leg (L)' },
  { id: 'leg-r', label: 'Leg (R)' },
] as const

export function BodyMapEditor({
  marks,
  onChange,
}: {
  marks: BodyMapMark[]
  onChange: (m: BodyMapMark[]) => void
}) {
  const [region, setRegion] = useState<string>('head')
  const [side, setSide] = useState<'front' | 'back'>('front')
  const [desc, setDesc] = useState('')

  const addMark = () => {
    if (!desc.trim()) return
    onChange([...marks, { region, side, description: desc.trim() }])
    setDesc('')
  }

  const remove = (idx: number) => {
    onChange(marks.filter((_, i) => i !== idx))
  }

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground text-sm">
        Optional: record areas discussed or observed. This does not replace clinical diagrams.
      </p>
      <div className="flex flex-wrap gap-2">
        {REGIONS.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setRegion(r.id)}
            className={`rounded-md border px-2 py-1 text-sm ${
              region === r.id ? 'border-primary bg-primary/10' : 'border-border'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          className={`rounded-md border px-3 py-1 text-sm ${side === 'front' ? 'border-primary bg-primary/10' : 'border-border'}`}
          onClick={() => setSide('front')}
        >
          Front
        </button>
        <button
          type="button"
          className={`rounded-md border px-3 py-1 text-sm ${side === 'back' ? 'border-primary bg-primary/10' : 'border-border'}`}
          onClick={() => setSide('back')}
        >
          Back
        </button>
      </div>
      <textarea
        className="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
        rows={2}
        placeholder="Short description for selected region"
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
      />
      <button
        type="button"
        className="bg-secondary text-secondary-foreground rounded-md px-3 py-1.5 text-sm font-medium"
        onClick={addMark}
      >
        Add mark
      </button>
      {marks.length > 0 && (
        <ul className="space-y-2">
          {marks.map((m, i) => (
            <li
              key={`${m.region}-${m.side}-${i}`}
              className="border-border flex items-start justify-between gap-2 rounded-lg border px-3 py-2 text-sm"
            >
              <span>
                <strong>{m.region}</strong> · {m.side} — {m.description}
              </span>
              <button type="button" className="text-destructive text-xs" onClick={() => remove(i)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function BodyMapViewer({ marks }: { marks: BodyMapMark[] }) {
  if (!marks.length) {
    return <p className="text-muted-foreground text-sm">No body map marks.</p>
  }
  return (
    <ul className="space-y-2">
      {marks.map((m, i) => (
        <li key={i} className="border-border rounded-lg border px-3 py-2 text-sm">
          <strong>{m.region}</strong> · {m.side} — {m.description}
        </li>
      ))}
    </ul>
  )
}
