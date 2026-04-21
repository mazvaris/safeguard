# Safeguard App — Build Progress

## Approach
Forms built using the `md-to-react-form` skill. Each form is a standalone self-contained `.tsx` file with its own in-memory state. No external dependencies beyond React. LocalStorage integration happens at the app/store level (Zustand), not inside the form components.

Top nav (AppShell, role selector) is excluded from form files per user instruction.

---

## Forms

| # | File | Role | Sections | Status |
|---|---|---|---|---|
| 1 | `src/forms/Form1InitialConcern.tsx` | Care Worker | Concern Details · Immediate Safety · Incident Details · Harm & Evidence · People Involved · Actions Taken | ✅ Done |
| 2 | `src/forms/Form2ConsentCommunication.tsx` | Care Worker | Consent · Mental Capacity · Representation & Communication | ✅ Done |
| 3 | `src/forms/Form3Triage.tsx` | Duty Manager | Risk Assessment · Routing Decision · Referral · Safeguards & Actions | ✅ Done |
| 4 | `src/forms/Form4Investigation.tsx` | Investigator | Enquiry Overview · Interviews & Evidence · Findings · Multi-agency & Referral · Recommendations | ✅ Done |
| 5 | `src/forms/Form5Closure.tsx` | Safeguarding Lead | Outcome · Support Provided · Learning & Improvement · Closure | ✅ Done |

---

## Notable Design Decisions

- **Primitives are inline in every file** — each form is fully self-contained per the skill spec. No shared component imports.
- **Conditional fields** — management allegation flag (Forms 1 + 3) shows an orange warning banner and triggers a restricted routing note. LA referral fields only appear when `la_referral_required = Yes`. Injury details only when `injury_present = Yes`. Etc.
- **Form state is in-memory** — localStorage integration is a Zustand concern at the app level, not inside the form components.
- **Top nav excluded** — role selector and AppShell are not part of these components per user instruction. Each form identifies its actor role in the sidebar header only (e.g. "Care Worker / Initial Concern").
- **Submit buttons are role-specific** — Form 1: "Submit concern", Form 2: "Save consent record", Form 3: "Submit triage", Form 4: "Submit investigation", Form 5: "Close case".
- **Closure checklist** — Form 5 includes a visual checklist of closure requirements before sign-off.
- **Substantiation pill** — Form 5 renders a colour-coded pill (red/green/amber/grey) based on the substantiation decision.
- **Risk badge** — Form 3 renders a colour-coded risk level badge inline after the risk level select.

---

## Log

- `2026-04-03` — Skill extracted and read (`md-to-react-form`). Task list created. `progress.md` initialised.
- `2026-04-03` — Form 1 built: 6 sections, 30+ fields, management allegation warning banner, conditional injury/evidence/witness fields.
- `2026-04-03` — Form 2 built: 3 sections, MCA Act info boxes, conditional capacity/best-interest/advocate fields.
- `2026-04-03` — Form 3 built: 4 sections, risk badge, management pathway bypass warning, conditional LA referral fields.
- `2026-04-03` — Form 4 built: 5 sections, pattern detection fields, multi-agency involvement, recommendations.
- `2026-04-03` — Form 5 built: 4 sections, substantiation pill, closure checklist, sign-off declaration with confirmation banner.

## Next Steps

- Wire forms into a Vite + React app shell
- Add Zustand store with localStorage persist
- Build Role Selector screen
- Build per-role dashboards (Care Worker / Manager / Investigator / Lead)
- Connect form submissions to store (create case on F1 submit, advance status on F3/F4/F5 submit)
- Build Case Detail view with role-gated tab rendering
