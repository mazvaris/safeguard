export type Role = 'Care Worker' | 'Duty Manager' | 'Investigator' | 'Safeguarding Lead'

export type CaseStatus =
  | 'LOGGED'
  | 'TRIAGED'
  | 'ESCALATED'
  | 'REFERRED'
  | 'UNDER_ENQUIRY'
  | 'AWAITING_OUTCOME'
  | 'CLOSED'

/** Raw form output from SafeguardApp form components */
export type FormBlob = Record<string, string | string[]>

export interface BodyMapMark {
  region: string
  side: 'front' | 'back'
  description: string
}

export interface EvidenceFile {
  id: string
  name: string
  dataUrl: string
  uploadedBy: Role
  uploadedAt: string
}

export interface AuditEntry {
  at: string
  by: Role
  action: string
  diff?: Record<string, unknown>
}

export interface Notification {
  id: string
  at: string
  message: string
  read: boolean
  caseId?: string
  roles: Role[]
}

export interface LAContact {
  id: string
  name: string
  borough: string
  phone: string
  email: string
}

export interface Case {
  id: string
  status: CaseStatus
  category: string[]
  serviceUserInitials: string
  locationLabel: string
  createdAt: string
  updatedAt: string
  concernAboutManagement: boolean
  form1?: FormBlob
  form2?: FormBlob
  form3?: FormBlob
  form4?: FormBlob
  form5?: FormBlob
  bodyMapAnnotations: BodyMapMark[]
  evidenceFiles: EvidenceFile[]
  auditLog: AuditEntry[]
  assignedInvestigatorRole: string
  restrictedFromManager: boolean
}

export interface SafeguardState {
  activeRole: Role
  cases: Case[]
  notifications: Notification[]
  laContacts: LAContact[]
  /** Simulated site filter for duty manager dashboard */
  managerLocation: string
  easyReadMode: boolean
}
