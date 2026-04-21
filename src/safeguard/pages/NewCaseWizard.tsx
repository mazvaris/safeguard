import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import Form1InitialConcern from '@safeguard-app/forms/Form1InitialConcern'
import Form2ConsentCommunication from '@safeguard-app/forms/Form2ConsentCommunication'

import { BodyMapEditor } from '../components/BodyMapEditor'
import { BlobSummary } from '../components/BlobSummary'
import { useSafeguardStore } from '../store'
import type { BodyMapMark, FormBlob } from '../types'

type WizardFormData = Record<string, string | string[]>

export function NewCaseWizard() {
  const navigate = useNavigate()
  const createCase = useSafeguardStore((s) => s.createCaseFromConcern)
  const activeRole = useSafeguardStore((s) => s.activeRole)

  const [step, setStep] = useState(1)
  const [initials, setInitials] = useState('')
  const [location, setLocation] = useState('Site A')
  const [form1, setForm1] = useState<WizardFormData | null>(null)
  const [form2, setForm2] = useState<WizardFormData | null>(null)
  const [marks, setMarks] = useState<BodyMapMark[]>([])

  const submitAll = () => {
    if (!form1 || !form2) return
    const id = createCase({
      serviceUserInitials: initials,
      locationLabel: location,
      form1: form1 as FormBlob,
      form2: form2 as FormBlob,
      bodyMapAnnotations: marks,
    })
    navigate(`/cases/${encodeURIComponent(id)}/confirmation`, { replace: true })
  }

  if (activeRole !== 'Care Worker') {
    return (
      <div className="mx-auto max-w-md space-y-4 text-center">
        <p className="text-muted-foreground text-sm">
          Switch to the <strong>Care Worker</strong> role on the home screen to raise a concern.
        </p>
        <button
          type="button"
          className="text-primary text-sm underline"
          onClick={() => navigate('/')}
        >
          Role selector
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-2 text-sm">
        {[1, 2, 3, 4].map((s) => (
          <span
            key={s}
            className={`rounded-full px-2 py-0.5 ${step === s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}
          >
            {s}
          </span>
        ))}
        <span className="text-muted-foreground">
          {step === 1 && 'Service user & location'}
          {step === 2 && 'Form 1 — Initial concern'}
          {step === 3 && 'Form 2 — Consent & communication'}
          {step === 4 && 'Body map & review'}
        </span>
      </div>

      {step === 1 && (
        <div className="border-border bg-card space-y-4 rounded-xl border p-6">
          <h2 className="font-semibold">Service user & location</h2>
          <label className="block space-y-1">
            <span className="text-sm font-medium">Service user initials</span>
            <input
              className="border-input bg-background w-full max-w-xs rounded-md border px-3 py-2 text-sm"
              value={initials}
              onChange={(e) => setInitials(e.target.value)}
              placeholder="e.g. A.B."
            />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">Location / site</span>
            <input
              className="border-input bg-background w-full max-w-xs rounded-md border px-3 py-2 text-sm"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ward or site name"
            />
          </label>
          <button
            type="button"
            className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium"
            onClick={() => {
              if (!initials.trim()) {
                window.alert('Please enter initials.')
                return
              }
              setStep(2)
            }}
          >
            Continue to Form 1
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="-mx-4 min-h-[70vh] md:mx-0">
          <Form1InitialConcern
            onSubmitComplete={(data) => {
              setForm1(data)
              setStep(3)
            }}
          />
        </div>
      )}

      {step === 3 && (
        <div className="-mx-4 min-h-[70vh] md:mx-0">
          <Form2ConsentCommunication
            onSubmitComplete={(data) => {
              setForm2(data)
              setStep(4)
            }}
          />
        </div>
      )}

      {step === 4 && form1 && form2 && (
        <div className="space-y-6">
          <section className="border-border bg-card space-y-3 rounded-xl border p-6">
            <h2 className="font-semibold">Review</h2>
            <p className="text-muted-foreground text-sm">
              {initials} · {location}
            </p>
            <BlobSummary data={form1 as FormBlob} title="Form 1 snapshot" />
            <BlobSummary data={form2 as FormBlob} title="Form 2 snapshot" />
          </section>
          <section className="border-border bg-card space-y-3 rounded-xl border p-6">
            <h2 className="font-semibold">Body map (optional)</h2>
            <BodyMapEditor marks={marks} onChange={setMarks} />
          </section>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="border-border rounded-lg border px-4 py-2 text-sm"
              onClick={() => setStep(3)}
            >
              Back
            </button>
            <button
              type="button"
              className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium"
              onClick={submitAll}
            >
              Submit concern
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
