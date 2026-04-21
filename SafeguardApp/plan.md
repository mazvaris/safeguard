# Safeguard App — MVP Plan

## Principles

- **Local storage only** — no backend, no auth server, no database
- **UI-first** — the goal is to validate screens, flows, and form separation
- **Separated concerns** — each role owns distinct forms; no form spans two roles
- **Lean** — nothing built that isn't needed to demonstrate the full workflow end to end

---

## Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Vite + React + TypeScript | No backend needed; fast DX; simple static output |
| Routing | React Router v6 | Standard SPA routing with nested routes |
| State / persistence | Zustand + `persist` middleware | One store, auto-syncs to localStorage, no boilerplate |
| Forms | React Hook Form + Zod | Validation without re-renders; schema-driven |
| UI | Tailwind CSS + shadcn/ui | Accessible primitives; no black-box library |
| Body map | Custom SVG component | No dependency needed for a click-annotated figure |
| Date/time | `date-fns` | Lightweight, no moment |

No backend. No API calls. No authentication server. Everything persists in `localStorage` via Zustand.

---

## Roles (Simulated — No Real Auth)

The app opens with a **Role Selector** screen. The user picks their role to simulate switching between actors. The selected role is stored in Zustand and drives navigation, visible tabs, and available actions throughout the session.

| Role | What they can do |
|---|---|
| **Care Worker** | Raise a new concern (Forms 1 + 2). View their own submitted cases. |
| **Duty Manager** | Triage cases in LOGGED status (Form 3). View cases at their location. |
| **Investigator** | Conduct investigation on cases assigned to them (Form 4). Upload evidence. |
| **Safeguarding Lead** | Assign investigators. Complete closure (Form 5). View all cases and full audit trail. |

No user accounts. No passwords. Switching role resets the active role in state and navigates to that role's dashboard.

---

## LocalStorage Schema

Managed by Zustand `persist`. All data lives under one store key: `safeguard_store`.

```ts
interface Store {
  activeRole: Role                   // current simulated role
  cases: Case[]                      // all cases
  notifications: Notification[]      // in-app alerts
  laContacts: LAContact[]            // pre-seeded sample (10–15 entries)
}

interface Case {
  id: string                         // auto-generated ref e.g. SG-2026-0001
  status: CaseStatus
  category: string[]
  serviceUserInitials: string        // no real PII in MVP — just initials
  locationLabel: string
  createdAt: string
  updatedAt: string
  concernAboutManagement: boolean

  form1?: Form1Data                  // concern raiser — see Form Separation
  form2?: Form2Data                  // consent/communication — same session as Form 1
  form3?: Form3Data                  // duty manager triage
  form4?: Form4Data                  // investigator enquiry
  form5?: Form5Data                  // safeguarding lead closure

  bodyMapAnnotations: BodyMapMark[]  // {region, side, description}
  evidenceFiles: EvidenceFile[]      // {name, dataUrl, uploadedBy, uploadedAt}
  auditLog: AuditEntry[]             // append-only array
  assignedInvestigatorRole: string   // "Investigator" (simulated)
  restrictedFromManager: boolean     // true when form1.involvesManagement = true
}

type CaseStatus =
  | 'LOGGED'
  | 'TRIAGED'
  | 'ESCALATED'
  | 'REFERRED'
  | 'UNDER_ENQUIRY'
  | 'AWAITING_OUTCOME'
  | 'CLOSED'
```

Every mutation appends an entry to `case.auditLog`:
```ts
interface AuditEntry {
  at: string        // ISO timestamp
  by: Role          // active role at time of action
  action: string    // e.g. "Form 1 submitted", "Status → TRIAGED", "Evidence uploaded"
  diff?: object     // changed fields snapshot (optional)
}
```

---

## Form Separation

Four distinct forms, four distinct actors. No form spans two roles.

### Form 1 — Initial Concern _(Care Worker)_

What happened. Who is at risk. What was seen or heard.

| Field | Type |
|---|---|
| `raised_via` | Single select |
| `source` | Single select |
| `category` | Multi-select |
| `category_other` | Long text |
| `immediate_danger` | Yes / No |
| `safe_now` | Yes / No / Unknown |
| `emergency_services` | Multi-select |
| `police_informed` | Yes / No |
| `urgent_medical_informed` | Yes / No |
| `incident_at` | DateTime |
| `time_accuracy` | Single select (exact / approximate) |
| `location_type` | Single select |
| `concern_basis` | Multi-select (witnessed / disclosed / suspected / found) |
| `summary` | Long text — required |
| `direct_observations` | Long text |
| `exact_words` | Long text |
| `injury_present` | Yes / No |
| `injury_details` | Long text |
| `body_map_done` | Yes / No |
| `alleged_source` | Single select |
| `involves_staff` | Yes / No |
| `involves_management` | Yes / No — triggers restricted routing if true |
| `others_at_risk` | Yes / No |
| `others_at_risk_details` | Long text |
| `immediate_action_taken` | Long text |
| `duty_manager_informed` | Yes / No |
| `declaration` | Checkbox — required |

_Submission creates the case in LOGGED status and appends the first audit entry._

---

### Form 2 — Consent & Communication _(Care Worker, same session)_

Filled immediately after Form 1 before final submission. Separate form, separate section of the wizard.

| Field | Type |
|---|---|
| `consent_sought` | Single select |
| `consent_outcome` | Single select |
| `consent_not_obtained_reason` | Long text |
| `capacity_concern` | Yes / No |
| `best_interest_needed` | Yes / No |
| `advocate_needed` | Yes / No |
| `advocate_involved` | Yes / No |
| `communication_needs` | Yes / No |
| `communication_adjustments` | Long text |
| `involvement_preferences` | Long text |

_Forms 1 + 2 are submitted together as a single action. They are stored and displayed separately._

---

### Form 3 — Triage & Routing _(Duty Manager)_

The manager's assessment of risk and what happens next. They do not re-enter the reporter's facts.

| Field | Type |
|---|---|
| `review_at` | DateTime — auto-filled |
| `risk_level` | Single select (Low / Medium / High / Critical) |
| `risk_rationale` | Long text |
| `threshold_met` | Single select |
| `triage_decision` | Single select |
| `staff_pathway_triggered` | Yes / No |
| `management_pathway_triggered` | Yes / No — read-only if form1.involves_management = true |
| `person_removed_pending_review` | Yes / No / N/A |
| `others_at_risk_reviewed` | Yes / No |
| `la_referral_required` | Yes / No |
| `referral_made_at` | DateTime |
| `referral_method` | Single select |
| `referral_reference` | Short text |
| `agencies_notified` | Multi-select |
| `internal_escalation` | Single select |
| `investigation_required` | Yes / No |
| `protection_plan_required` | Yes / No |
| `immediate_safeguards` | Long text |
| `follow_up_actions` | Long text |
| `follow_up_due` | Date |
| `reviewer_notes` | Long text |

_Submission advances status to TRIAGED or ESCALATED. Creates notification for Safeguarding Lead._

---

### Form 4 — Investigation _(Investigator)_

What was found during the enquiry. The investigator does not re-enter triage decisions.

| Field | Type |
|---|---|
| `investigation_start` | DateTime — auto-filled |
| `enquiry_summary` | Long text |
| `people_interviewed` | Long text |
| `evidence_reviewed` | Long text |
| `findings` | Long text — required |
| `patterns_identified` | Yes / No |
| `pattern_details` | Long text |
| `multi_agency_involvement` | Yes / No |
| `agency_details` | Long text |
| `referral_outcome` | Long text |
| `risk_at_close_of_enquiry` | Single select |
| `recommended_actions` | Long text |
| `investigation_notes` | Long text |

_Submission advances status to AWAITING_OUTCOME. Creates notification for Safeguarding Lead._

---

### Form 5 — Closure _(Safeguarding Lead)_

Final decision, learning, and formal closure. Lead does not re-enter investigation findings.

| Field | Type |
|---|---|
| `substantiation` | Single select (Substantiated / Unsubstantiated / Inconclusive / N/A) |
| `substantiation_rationale` | Long text |
| `outcome_summary` | Long text — required |
| `support_provided` | Long text |
| `care_plan_review_required` | Yes / No |
| `training_need_identified` | Yes / No |
| `policy_change_required` | Yes / No |
| `lessons_learned` | Long text |
| `closure_reason` | Long text — required |
| `sign_off_declaration` | Checkbox — required |

_Submission sets status to CLOSED. Appends final audit entry. Creates notification for original Care Worker and Duty Manager._

---

## Screen Map & Connections

```
/
└── Role Selector
      Select role → navigate to role dashboard
      ┌─────────────────────────────────────────────────────────────┐
      │                    CARE WORKER                              │
      │  /cw/dashboard                                              │
      │    ├── "Raise a concern" button → /cases/new               │
      │    └── My submitted cases (list, read-only) → /cases/:id   │
      │                                                             │
      │  /cases/new  (Form Wizard — 4 steps)                        │
      │    Step 1: Service user + location                          │
      │    Step 2: Form 1 — Incident details                        │
      │    Step 3: Form 2 — Consent & communication                 │
      │    Step 4: Body map (optional) + review + submit            │
      │    → on submit → /cases/:id/confirmation                    │
      └─────────────────────────────────────────────────────────────┘

      ┌─────────────────────────────────────────────────────────────┐
      │                    DUTY MANAGER                             │
      │  /mgr/dashboard                                             │
      │    ├── "Needs triage" list (LOGGED cases) → /cases/:id     │
      │    └── All location cases (list) → /cases/:id              │
      │                                                             │
      │  /cases/:id  (Case Detail — manager view)                   │
      │    Tabs: Overview | Concern (F1+F2 read-only) | Triage      │
      │    "Triage" tab → Form 3 inline panel                       │
      │    → on submit → status badge updates → Safeguarding Lead   │
      │                  notified                                   │
      └─────────────────────────────────────────────────────────────┘

      ┌─────────────────────────────────────────────────────────────┐
      │                    INVESTIGATOR                             │
      │  /inv/dashboard                                             │
      │    └── Assigned cases list → /cases/:id                    │
      │                                                             │
      │  /cases/:id  (Case Detail — investigator view)              │
      │    Tabs: Overview | Concern | Triage | Investigation | Evidence │
      │    "Investigation" tab → Form 4 inline panel                │
      │    "Evidence" tab → upload + view files                     │
      │    → on submit → status → AWAITING_OUTCOME                  │
      └─────────────────────────────────────────────────────────────┘

      ┌─────────────────────────────────────────────────────────────┐
      │                    SAFEGUARDING LEAD                        │
      │  /lead/dashboard                                            │
      │    ├── All cases (filterable list) → /cases/:id            │
      │    ├── Overdue cases panel                                  │
      │    └── Summary metrics (open / triaged / awaiting / closed) │
      │                                                             │
      │  /cases/:id  (Case Detail — lead view)                      │
      │    Tabs: Overview | Concern | Triage | Investigation |      │
      │          Closure | Evidence | Audit Log                     │
      │    "Assign investigator" action (Overview tab)              │
      │    "Closure" tab → Form 5 inline panel                      │
      │    "Audit Log" tab → full append-only timeline              │
      └─────────────────────────────────────────────────────────────┘
```

---

## Route Map

| Route | Who sees it | Purpose |
|---|---|---|
| `/` | Everyone | Role Selector — pick active role |
| `/cw/dashboard` | Care Worker | My cases + raise concern CTA |
| `/mgr/dashboard` | Duty Manager | Cases needing triage |
| `/inv/dashboard` | Investigator | Assigned cases |
| `/lead/dashboard` | Safeguarding Lead | All cases + metrics |
| `/cases/new` | Care Worker | Form wizard (Steps 1–4) |
| `/cases/:id` | All roles | Case detail (tabs vary by role) |
| `/cases/:id/confirmation` | Care Worker | Confirmation after Form 1+2 submit |
| `/cases/:id/body-map` | All roles | SVG body map viewer (read-only except during Form 1) |
| `/la-directory` | All roles | Searchable LA contact list (read-only) |
| `/notifications` | All roles | In-app notification inbox |

---

## Case Detail Tabs by Role

The same `/cases/:id` route renders different tabs depending on the active role. Each tab maps to exactly one form or one read-only view.

| Tab | Care Worker | Duty Manager | Investigator | Safeguarding Lead |
|---|---|---|---|---|
| **Overview** | Read-only | Read-only + assign action | Read-only | Read-only + assign investigator |
| **Concern** (F1+F2) | Read-only | Read-only | Read-only | Read-only |
| **Triage** (F3) | Hidden | Editable if LOGGED, else read-only | Read-only | Read-only |
| **Investigation** (F4) | Hidden | Hidden | Editable if assigned, else read-only | Read-only |
| **Closure** (F5) | Hidden | Hidden | Hidden | Editable if AWAITING_OUTCOME |
| **Evidence** | Hidden | Hidden | Upload + view | Upload + view + delete |
| **Audit Log** | Hidden | Hidden | Hidden | Full read-only timeline |

---

## Case Status Flow

```
[Care Worker submits F1+F2]
        ↓
     LOGGED
        ↓ [Duty Manager submits F3]
     TRIAGED  ──→  ESCALATED (if risk = Critical)
        ↓
     REFERRED (if la_referral_required = true, set by manager)
        ↓ [Lead assigns investigator]
  UNDER_ENQUIRY
        ↓ [Investigator submits F4]
  AWAITING_OUTCOME
        ↓ [Lead submits F5]
     CLOSED
```

Each transition appends an audit entry and writes a notification.

---

## Key Components

### Shared

| Component | Used on |
|---|---|
| `RoleSelector` | `/` |
| `AppShell` | All authenticated screens — sidebar + role badge + notification bell |
| `Sidebar` | Role-filtered navigation links |
| `CaseList` | All dashboards |
| `CaseCard` | Inside CaseList — ref, status badge, category chips, days open |
| `CaseStatusBadge` | CaseCard, case detail header |
| `NotificationBell` | AppShell — unread count badge, links to `/notifications` |
| `AuditTimeline` | `/cases/:id` Audit Log tab |
| `StatusTransitionDisplay` | Case detail header — pipeline stepper |

### Form Wizard (Care Worker)

| Component | Step |
|---|---|
| `WizardShell` | Outer wrapper — step counter, back/next/submit |
| `StepServiceUser` | Step 1 — initials, location |
| `StepForm1` | Step 2 — incident details (Form 1 fields) |
| `StepForm2` | Step 3 — consent and communication (Form 2 fields) |
| `StepReview` | Step 4 — body map toggle + summary + submit |

### Case Detail (all roles)

| Component | Purpose |
|---|---|
| `CaseDetailShell` | Tab container — renders tabs based on role |
| `OverviewTab` | Status, category, key dates, assign investigator (lead only) |
| `ConcernTab` | Read-only render of Form 1 + Form 2 data |
| `TriageTab` | Form 3 — editable for manager when LOGGED, else read-only |
| `InvestigationTab` | Form 4 — editable for investigator when assigned |
| `ClosureTab` | Form 5 — editable for lead when AWAITING_OUTCOME |
| `EvidenceTab` | Upload zone + file list (role-gated) |
| `AuditLogTab` | Paginated append-only audit entries (lead only) |

### Body Map

| Component | Purpose |
|---|---|
| `BodyMapSVG` | Clickable SVG — front + back figure. Each region is a `<path>` with click handler |
| `AnnotationPopover` | Opens on region click — description field + save |
| `AnnotationMarker` | Small dot overlay on marked regions |
| `BodyMapViewer` | Read-only — renders saved annotations on the SVG |

---

## Build Phases

### Phase 1 — Core workflow, end to end

Goal: raise a concern → triage → investigate → close. All four forms working. Audit trail written at each step.

1. Zustand store + localStorage persist — `Case`, `CaseStatus`, `AuditEntry` types
2. Role Selector screen
3. `AppShell` + `Sidebar` (role-filtered links)
4. `/cases/new` — Form Wizard (Steps 1–4, Forms 1+2, no body map yet)
5. `/cw/dashboard` — my cases list + raise concern CTA
6. `/cases/:id` — `CaseDetailShell` + `OverviewTab` + `ConcernTab` (read-only)
7. `TriageTab` (Form 3) — manager view
8. `/mgr/dashboard` — cases needing triage list
9. `InvestigationTab` (Form 4) — investigator view
10. `/inv/dashboard` — assigned cases list
11. `ClosureTab` (Form 5) — lead view
12. `/lead/dashboard` — all cases + status breakdown
13. Case status transitions wired up — each form submit advances status + writes audit entry
14. In-app notifications written to store on each status transition
15. `/notifications` page

### Phase 2 — Evidence, body map, LA directory, audit log UI

1. `BodyMapSVG` + `AnnotationPopover` — added to Form Wizard Step 4
2. `BodyMapViewer` — read-only, shown in ConcernTab
3. `EvidenceTab` — file upload (FileReader → dataURL → store), file list
4. `AuditLogTab` — paginated audit timeline for lead
5. `/la-directory` — pre-seeded list, searchable by name/borough
6. Overdue cases panel on lead dashboard (cases in LOGGED > 24h, TRIAGED > 48h)
7. `CaseStatusBadge` colour-coded by status
8. Management allegation flag — when Form 1 `involves_management = true`, set `restrictedFromManager = true` on case, hide from manager dashboard

### Phase 3 — Polish and accessibility

1. Easy-read mode toggle (stored in Zustand) — simplified labels, larger text, more whitespace
2. Keyboard navigation audit — all forms operable without mouse
3. ARIA labels on all interactive elements
4. Empty states for all lists
5. Confirmation dialogs for destructive actions
6. Form autosave to `sessionStorage` (recover if browser tab closed mid-wizard)

---

## What Is Not Built in This MVP

- Real authentication and user accounts
- Backend, API, or database
- Email notifications (in-app only)
- File virus scanning
- PDF/CSV export
- Predictive or trend analytics
- Service user portal
- Welsh / easy-read form variants
- Postcode-to-LA matching API
- Branch benchmarking or cross-location reports
