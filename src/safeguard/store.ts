import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { formatISO } from 'date-fns'

import type { AuditEntry, BodyMapMark, Case, CaseStatus, EvidenceFile, FormBlob, Notification, Role } from './types'
import { generateCaseRef, nextEvidenceId, nextNotificationId } from './lib/ids'
import { SEED_LA_CONTACTS } from './lib/seedLa'

function audit(at: string, by: Role, action: string, diff?: Record<string, unknown>): AuditEntry {
  return { at, by, action, diff }
}

function pushNotification(
  set: (partial: Partial<SafeguardStore>) => void,
  get: () => SafeguardStore,
  message: string,
  roles: Role[],
  caseId?: string
) {
  const n: Notification = {
    id: nextNotificationId(),
    at: formatISO(new Date()),
    message,
    read: false,
    caseId,
    roles,
  }
  set({ notifications: [n, ...get().notifications] })
}

interface SafeguardStore {
  activeRole: Role
  cases: Case[]
  notifications: Notification[]
  laContacts: typeof SEED_LA_CONTACTS
  managerLocation: string
  easyReadMode: boolean

  setActiveRole: (role: Role) => void
  toggleEasyRead: () => void

  createCaseFromConcern: (input: {
    serviceUserInitials: string
    locationLabel: string
    form1: FormBlob
    form2: FormBlob
    bodyMapAnnotations: BodyMapMark[]
  }) => string

  updateCaseForm3: (caseId: string, form3: FormBlob) => void
  updateCaseForm4: (caseId: string, form4: FormBlob) => void
  updateCaseForm5: (caseId: string, form5: FormBlob) => void

  assignInvestigator: (caseId: string) => void
  addEvidence: (caseId: string, file: Omit<EvidenceFile, 'id'>) => void
  removeEvidence: (caseId: string, evidenceId: string) => void

  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void

  updateBodyMap: (caseId: string, marks: BodyMapMark[]) => void
}

function involvesManagement(form1: FormBlob): boolean {
  return String(form1.s5_involvesManagement ?? '').toLowerCase() === 'yes'
}

function categoryFromForm1(form1: FormBlob): string[] {
  const c = form1.s1_category
  return Array.isArray(c) ? c : c ? [String(c)] : []
}

export const useSafeguardStore = create<SafeguardStore>()(
  persist(
    (set, get) => ({
      activeRole: 'Care Worker',
      cases: [],
      notifications: [],
      laContacts: SEED_LA_CONTACTS,
      managerLocation: 'Site A',
      easyReadMode: false,

      setActiveRole: (role) => set({ activeRole: role }),
      toggleEasyRead: () => set((s) => ({ easyReadMode: !s.easyReadMode })),

      createCaseFromConcern: (input) => {
        const id = generateCaseRef(get().cases.length)
        const now = formatISO(new Date())
        const restricted = involvesManagement(input.form1)
        const newCase: Case = {
          id,
          status: 'LOGGED',
          category: categoryFromForm1(input.form1),
          serviceUserInitials: input.serviceUserInitials.trim() || '—',
          locationLabel: input.locationLabel.trim() || '—',
          createdAt: now,
          updatedAt: now,
          concernAboutManagement: restricted,
          form1: input.form1,
          form2: input.form2,
          form3: undefined,
          form4: undefined,
          form5: undefined,
          bodyMapAnnotations: input.bodyMapAnnotations,
          evidenceFiles: [],
          auditLog: [
            audit(now, get().activeRole, 'Concern submitted (Forms 1 & 2)', { status: 'LOGGED' }),
          ],
          assignedInvestigatorRole: 'Investigator',
          restrictedFromManager: restricted,
        }
        set((s) => ({ cases: [newCase, ...s.cases] }))
        pushNotification(
          set,
          get,
          `New safeguarding concern logged: ${id}`,
          ['Duty Manager', 'Safeguarding Lead'],
          id
        )
        return id
      },

      updateCaseForm3: (caseId, form3) => {
        const now = formatISO(new Date())
        const role = get().activeRole
        set((s) => ({
          cases: s.cases.map((c) => {
            if (c.id !== caseId) return c
            const risk = String(form3.s1_riskLevel ?? '')
            let status: CaseStatus = 'TRIAGED'
            if (risk === 'Critical') status = 'ESCALATED'
            else if (String(form3.s3_laReferralRequired ?? '').toLowerCase() === 'yes') {
              status = 'REFERRED'
            }
            return {
              ...c,
              form3,
              status,
              updatedAt: now,
              auditLog: [
                ...c.auditLog,
                audit(now, role, `Triage submitted · Status → ${status}`, { form3: 'submitted' }),
              ],
            }
          }),
        }))
        pushNotification(
          set,
          get,
          `Case ${caseId} triaged — review required`,
          ['Safeguarding Lead'],
          caseId
        )
      },

      updateCaseForm4: (caseId, form4) => {
        const now = formatISO(new Date())
        const role = get().activeRole
        set((s) => ({
          cases: s.cases.map((c) => {
            if (c.id !== caseId) return c
            return {
              ...c,
              form4,
              status: 'AWAITING_OUTCOME' as CaseStatus,
              updatedAt: now,
              auditLog: [
                ...c.auditLog,
                audit(now, role, 'Investigation submitted · Status → AWAITING_OUTCOME', { form4: 'submitted' }),
              ],
            }
          }),
        }))
        pushNotification(
          set,
          get,
          `Investigation complete for ${caseId} — outcome pending`,
          ['Safeguarding Lead'],
          caseId
        )
      },

      updateCaseForm5: (caseId, form5) => {
        const now = formatISO(new Date())
        const role = get().activeRole
        set((s) => ({
          cases: s.cases.map((c) => {
            if (c.id !== caseId) return c
            return {
              ...c,
              form5,
              status: 'CLOSED' as CaseStatus,
              updatedAt: now,
              auditLog: [
                ...c.auditLog,
                audit(now, role, 'Case closed (Form 5)', { form5: 'submitted' }),
              ],
            }
          }),
        }))
        pushNotification(
          set,
          get,
          `Case ${caseId} closed`,
          ['Care Worker', 'Duty Manager'],
          caseId
        )
      },

      assignInvestigator: (caseId) => {
        const now = formatISO(new Date())
        const role = get().activeRole
        set((s) => ({
          cases: s.cases.map((c) => {
            if (c.id !== caseId) return c
            if (c.status !== 'TRIAGED' && c.status !== 'ESCALATED' && c.status !== 'REFERRED') return c
            return {
              ...c,
              status: 'UNDER_ENQUIRY' as CaseStatus,
              updatedAt: now,
              auditLog: [
                ...c.auditLog,
                audit(now, role, 'Investigator assigned · Status → UNDER_ENQUIRY'),
              ],
            }
          }),
        }))
        pushNotification(set, get, `You have been assigned case ${caseId}`, ['Investigator'], caseId)
      },

      addEvidence: (caseId, file) => {
        const now = formatISO(new Date())
        const role = get().activeRole
        const full: EvidenceFile = { ...file, id: nextEvidenceId() }
        set((s) => ({
          cases: s.cases.map((c) => {
            if (c.id !== caseId) return c
            return {
              ...c,
              evidenceFiles: [...c.evidenceFiles, full],
              updatedAt: now,
              auditLog: [
                ...c.auditLog,
                audit(now, role, `Evidence uploaded: ${file.name}`),
              ],
            }
          }),
        }))
      },

      removeEvidence: (caseId, evidenceId) => {
        const now = formatISO(new Date())
        const role = get().activeRole
        set((s) => ({
          cases: s.cases.map((c) => {
            if (c.id !== caseId) return c
            const ev = c.evidenceFiles.find((e) => e.id === evidenceId)
            return {
              ...c,
              evidenceFiles: c.evidenceFiles.filter((e) => e.id !== evidenceId),
              updatedAt: now,
              auditLog: [
                ...c.auditLog,
                audit(now, role, `Evidence removed: ${ev?.name ?? evidenceId}`),
              ],
            }
          }),
        }))
      },

      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),

      markAllNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),

      updateBodyMap: (caseId, marks) => {
        const now = formatISO(new Date())
        set((s) => ({
          cases: s.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  bodyMapAnnotations: marks,
                  updatedAt: now,
                  auditLog: [...c.auditLog, audit(now, get().activeRole, 'Body map updated')],
                }
              : c
          ),
        }))
      },
    }),
    { name: 'safeguard_store' }
  )
)
