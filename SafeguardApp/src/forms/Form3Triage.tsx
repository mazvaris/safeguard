import React, { useState, useCallback } from "react";

// ── Types ──────────────────────────────────────────────────────────────────
type FormData = Record<string, string | string[]>;

interface SectionProps {
  data: FormData;
  set: (key: string, val: string) => void;
  setArr: (key: string, val: string[]) => void;
}

// ── Constants ──────────────────────────────────────────────────────────────
const SECTIONS = [
  {
    id: "s1", label: "Risk Assessment", short: "Risk Assessment", icon: "⚠",
    desc: "Assess the current risk level and whether the safeguarding threshold has been met",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
        <line x1="12" y1="9" x2="12" y2="13"/>
        <line x1="12" y1="17" x2="12.01" y2="17"/>
      </svg>
    ),
  },
  {
    id: "s2", label: "Routing Decision", short: "Routing", icon: "🔀",
    desc: "Determine the escalation path and whether a separate management route is needed",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"/>
        <path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M12 2v2M12 20v2M2 12h2M20 12h2M17.66 17.66l-1.41-1.41M6.34 17.66l1.41-1.41"/>
      </svg>
    ),
  },
  {
    id: "s3", label: "Referral", short: "Referral", icon: "📤",
    desc: "Record whether a referral to the local authority or other agencies has been made",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="12" y1="18" x2="12" y2="12"/>
        <line x1="9" y1="15" x2="12" y2="12"/>
        <line x1="15" y1="15" x2="12" y2="12"/>
      </svg>
    ),
  },
  {
    id: "s4", label: "Safeguards & Actions", short: "Actions", icon: "✅",
    desc: "Document immediate safeguards put in place and follow-up actions required",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4"/>
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
      </svg>
    ),
  },
];

const INITIAL_DATA: FormData = {
  s1_riskLevel: "", s1_riskRationale: "", s1_thresholdMet: "",
  s2_triageDecision: "", s2_staffPathway: "", s2_managementPathway: "",
  s2_personRemovedPending: "", s2_othersAtRiskReviewed: "",
  s3_laReferralRequired: "", s3_referralMadeAt: "", s3_referralMethod: "",
  s3_referralReference: "", s3_agenciesNotified: [],
  s4_internalEscalation: "", s4_investigationRequired: "", s4_protectionPlanRequired: "",
  s4_immediateSafeguards: "", s4_followUpActions: "", s4_followUpDue: "",
  s4_assignedCaseOwner: "", s4_reviewerNotes: "",
};

// ── Primitive Components ───────────────────────────────────────────────────
function Label({ children, required = false }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 600, color: "#334155", marginBottom: "0.375rem" }}>
      {children}{required && <span style={{ color: "#6366F1", marginLeft: "0.25rem" }}>*</span>}
    </label>
  );
}

function Hint({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: "0.75rem", color: "#94A3B8", marginBottom: "0.375rem", marginTop: "-0.125rem" }}>{children}</p>;
}

function TextInput({ id, placeholder, value, onChange, type = "text" }: {
  id: string; placeholder?: string; value: string; onChange: (v: string) => void; type?: string;
}) {
  return (
    <input type={type} id={id} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)}
      style={{ width: "100%", padding: "0.625rem 0.875rem", borderRadius: "0.5rem", border: "1px solid #E2E8F0", backgroundColor: "white", color: "#1E293B", fontSize: "0.875rem", boxSizing: "border-box", outline: "none", fontFamily: "inherit" }}
      onFocus={e => { e.target.style.borderColor = "#818CF8"; e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.15)"; }}
      onBlur={e => { e.target.style.borderColor = "#E2E8F0"; e.target.style.boxShadow = "none"; }}
    />
  );
}

function Textarea({ id, placeholder, value, onChange, rows = 3 }: {
  id: string; placeholder?: string; value: string; onChange: (v: string) => void; rows?: number;
}) {
  return (
    <textarea id={id} placeholder={placeholder} value={value} rows={rows} onChange={e => onChange(e.target.value)}
      style={{ width: "100%", padding: "0.625rem 0.875rem", borderRadius: "0.5rem", border: "1px solid #E2E8F0", backgroundColor: "white", color: "#1E293B", fontSize: "0.875rem", boxSizing: "border-box", outline: "none", resize: "vertical", fontFamily: "inherit" }}
      onFocus={e => { e.target.style.borderColor = "#818CF8"; e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.15)"; }}
      onBlur={e => { e.target.style.borderColor = "#E2E8F0"; e.target.style.boxShadow = "none"; }}
    />
  );
}

function Select({ id, options, value, onChange, placeholder = "Select…" }: {
  id: string; options: string[]; value: string; onChange: (v: string) => void; placeholder?: string;
}) {
  return (
    <div style={{ position: "relative" }}>
      <select id={id} value={value} onChange={e => onChange(e.target.value)}
        style={{ width: "100%", padding: "0.625rem 2.25rem 0.625rem 0.875rem", borderRadius: "0.5rem", border: "1px solid #E2E8F0", backgroundColor: "white", color: value ? "#1E293B" : "#94A3B8", fontSize: "0.875rem", appearance: "none", cursor: "pointer", outline: "none", fontFamily: "inherit" }}
        onFocus={e => { e.target.style.borderColor = "#818CF8"; e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.15)"; }}
        onBlur={e => { e.target.style.borderColor = "#E2E8F0"; e.target.style.boxShadow = "none"; }}
      >
        <option value="">{placeholder}</option>
        {options.map(o => <option key={o} value={o} style={{ color: "#1E293B" }}>{o}</option>)}
      </select>
      <span style={{ pointerEvents: "none", position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "#94A3B8", fontSize: "0.75rem" }}>▾</span>
    </div>
  );
}

function YesNo({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return <Select id={id} options={["Yes", "No"]} value={value} onChange={onChange} />;
}

function YesNoNA({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return <Select id={id} options={["Yes", "No", "Not applicable"]} value={value} onChange={onChange} />;
}

function CheckboxGroup({ options, values, onChange }: {
  options: string[]; values: string[]; onChange: (v: string[]) => void;
}) {
  const toggle = (opt: string) =>
    onChange(values.includes(opt) ? values.filter(v => v !== opt) : [...values, opt]);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
      {options.map(opt => (
        <label key={opt} style={{ display: "flex", alignItems: "flex-start", gap: "0.625rem", cursor: "pointer" }}>
          <input type="checkbox" checked={values.includes(opt)} onChange={() => toggle(opt)}
            style={{ marginTop: "0.125rem", width: "1rem", height: "1rem", accentColor: "#4F46E5", flexShrink: 0 }} />
          <span style={{ fontSize: "0.875rem", color: "#374151", lineHeight: 1.5 }}>{opt}</span>
        </label>
      ))}
    </div>
  );
}

function Row({ label, hint, required, children }: { label: string; hint?: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: "1.25rem" }}>
      <Label required={required}>{label}</Label>
      {hint && <Hint>{hint}</Hint>}
      {children}
    </div>
  );
}

function Card({ title, badge, children }: { title?: string; badge?: number; children: React.ReactNode }) {
  return (
    <div style={{ backgroundColor: "white", border: "1px solid #E2E8F0", borderRadius: "1rem", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", padding: "1.5rem", marginBottom: "1.25rem" }}>
      {title && (
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem" }}>
          {badge !== undefined && (
            <span style={{ width: "2rem", height: "2rem", borderRadius: "50%", backgroundColor: "#4F46E5", color: "white", fontSize: "0.75rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{badge}</span>
          )}
          <h3 style={{ fontWeight: 600, color: "#1E293B", fontSize: "0.9375rem", margin: 0 }}>{title}</h3>
        </div>
      )}
      {children}
    </div>
  );
}

function RiskBadge({ level }: { level: string }) {
  const colours: Record<string, { bg: string; text: string; border: string }> = {
    "Low": { bg: "#F0FDF4", text: "#166534", border: "#BBF7D0" },
    "Medium": { bg: "#FFFBEB", text: "#92400E", border: "#FDE68A" },
    "High": { bg: "#FFF7ED", text: "#9A3412", border: "#FED7AA" },
    "Critical": { bg: "#FEF2F2", text: "#991B1B", border: "#FECACA" },
  };
  const c = colours[level];
  if (!c) return null;
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", padding: "0.375rem 0.75rem", borderRadius: "999px", backgroundColor: c.bg, border: `1px solid ${c.border}`, marginTop: "0.75rem" }}>
      <span style={{ width: "0.5rem", height: "0.5rem", borderRadius: "50%", backgroundColor: c.text, display: "inline-block" }} />
      <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: c.text }}>{level} risk</span>
    </div>
  );
}

// ── Section Components ─────────────────────────────────────────────────────
function Section1({ data, set }: SectionProps) {
  return (
    <>
      <Card title="Risk level" badge={1}>
        <Row label="Current risk level" required>
          <Select id="s1_riskLevel" value={data.s1_riskLevel as string} onChange={v => set("s1_riskLevel", v)}
            options={["Low", "Medium", "High", "Critical"]} />
        </Row>
        {data.s1_riskLevel && <RiskBadge level={data.s1_riskLevel as string} />}
        <div style={{ marginTop: "1.25rem" }}>
          <Row label="Risk rationale" required hint="Explain the factors that determine this risk level">
            <Textarea id="s1_riskRationale" placeholder="Explain why this risk level has been assigned…"
              value={data.s1_riskRationale as string} onChange={v => set("s1_riskRationale", v)} rows={4} />
          </Row>
        </div>
      </Card>

      <Card title="Safeguarding threshold" badge={2}>
        <Row label="Has the safeguarding threshold been met?" required
          hint="Consider whether the concern amounts to abuse or neglect under the Care Act 2014">
          <Select id="s1_thresholdMet" value={data.s1_thresholdMet as string} onChange={v => set("s1_thresholdMet", v)}
            options={[
              "Yes — threshold met, proceed as safeguarding",
              "No — below threshold, manage as a concern or complaint",
              "Unclear — further information needed",
              "Referred to safeguarding lead for decision",
            ]} />
        </Row>
      </Card>
    </>
  );
}

function Section2({ data, set }: SectionProps) {
  return (
    <>
      <Card title="Triage decision" badge={1}>
        <Row label="What is the triage decision?" required>
          <Select id="s2_triageDecision" value={data.s2_triageDecision as string} onChange={v => set("s2_triageDecision", v)}
            options={[
              "Manage internally — no external referral needed",
              "Refer to local authority safeguarding team",
              "Refer to police",
              "Refer to both local authority and police",
              "Escalate to safeguarding lead for decision",
              "No further action — concern not substantiated at triage",
            ]} />
        </Row>
      </Card>

      <Card title="Allegation pathway" badge={2}>
        <Row label="Has the allegation against a staff member pathway been triggered?" required>
          <YesNo id="s2_staffPathway" value={data.s2_staffPathway as string} onChange={v => set("s2_staffPathway", v)} />
        </Row>
        <Row label="Has the allegation against management / provider pathway been triggered?" required
          hint="If Yes, this case bypasses local management and is reviewed by the Safeguarding Lead">
          <YesNo id="s2_managementPathway" value={data.s2_managementPathway as string} onChange={v => set("s2_managementPathway", v)} />
        </Row>
        {data.s2_managementPathway === "Yes" && (
          <div style={{ backgroundColor: "#FFF7ED", border: "1px solid #FED7AA", borderRadius: "0.75rem", padding: "1rem", display: "flex", gap: "0.625rem", alignItems: "flex-start", marginBottom: "1.25rem" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EA580C" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: "0.125rem" }}>
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            <p style={{ fontSize: "0.8125rem", color: "#9A3412", margin: 0, lineHeight: 1.5 }}>
              Impartial investigation route activated. The implicated manager will not have visibility of this case. The Safeguarding Lead will coordinate the review.
            </p>
          </div>
        )}
      </Card>

      <Card title="Immediate protective measures" badge={3}>
        <Row label="Has the person alleged to have caused harm been restricted or removed pending review?">
          <YesNoNA id="s2_personRemovedPending" value={data.s2_personRemovedPending as string} onChange={v => set("s2_personRemovedPending", v)} />
        </Row>
        <Row label="Have others potentially at risk been reviewed?">
          <YesNo id="s2_othersAtRiskReviewed" value={data.s2_othersAtRiskReviewed as string} onChange={v => set("s2_othersAtRiskReviewed", v)} />
        </Row>
      </Card>
    </>
  );
}

function Section3({ data, set, setArr }: SectionProps) {
  const agencies = (data.s3_agenciesNotified as string[]) || [];
  return (
    <>
      <Card title="Local authority referral" badge={1}>
        <Row label="Is a referral to the local authority safeguarding team required?" required>
          <YesNo id="s3_laReferralRequired" value={data.s3_laReferralRequired as string} onChange={v => set("s3_laReferralRequired", v)} />
        </Row>
        {data.s3_laReferralRequired === "Yes" && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <Row label="Referral made — date">
                <TextInput id="s3_referralMadeAt" type="date" value={data.s3_referralMadeAt as string} onChange={v => set("s3_referralMadeAt", v)} />
              </Row>
              <Row label="Referral method">
                <Select id="s3_referralMethod" value={data.s3_referralMethod as string} onChange={v => set("s3_referralMethod", v)}
                  options={["Phone", "Secure email", "Online portal", "In person", "Fax", "Other"]} />
              </Row>
            </div>
            <Row label="Referral reference number" hint="Record the reference given by the receiving team if provided">
              <TextInput id="s3_referralReference" placeholder="e.g. MASH-2026-00142"
                value={data.s3_referralReference as string} onChange={v => set("s3_referralReference", v)} />
            </Row>
          </>
        )}
      </Card>

      <Card title="Other agencies notified" badge={2}>
        <Row label="Which agencies have been notified?" hint="Select all that apply">
          <CheckboxGroup
            options={["Police", "NHS / GP", "Integrated Care Board", "Hospital", "DoLS team", "CQC", "Advocacy service", "Housing", "None"]}
            values={agencies}
            onChange={v => setArr("s3_agenciesNotified", v)}
          />
        </Row>
      </Card>
    </>
  );
}

function Section4({ data, set }: SectionProps) {
  return (
    <>
      <Card title="Escalation and investigation" badge={1}>
        <Row label="Internal escalation level" required>
          <Select id="s4_internalEscalation" value={data.s4_internalEscalation as string} onChange={v => set("s4_internalEscalation", v)}
            options={["Duty manager only", "Safeguarding lead informed", "Senior management informed", "Board / governance notified"]} />
        </Row>
        <Row label="Is a formal investigation or internal enquiry required?" required>
          <YesNo id="s4_investigationRequired" value={data.s4_investigationRequired as string} onChange={v => set("s4_investigationRequired", v)} />
        </Row>
        <Row label="Is a protection / safety plan required?">
          <YesNo id="s4_protectionPlanRequired" value={data.s4_protectionPlanRequired as string} onChange={v => set("s4_protectionPlanRequired", v)} />
        </Row>
      </Card>

      <Card title="Safeguards put in place" badge={2}>
        <Row label="Describe the immediate safeguards put in place" required hint="What specific actions have been taken to reduce current risk?">
          <Textarea id="s4_immediateSafeguards" placeholder="Describe the safeguards implemented…"
            value={data.s4_immediateSafeguards as string} onChange={v => set("s4_immediateSafeguards", v)} rows={4} />
        </Row>
      </Card>

      <Card title="Follow-up actions" badge={3}>
        <Row label="Required follow-up actions" hint="List the actions required, one per line">
          <Textarea id="s4_followUpActions" placeholder="1. Action…&#10;2. Action…&#10;3. Action…"
            value={data.s4_followUpActions as string} onChange={v => set("s4_followUpActions", v)} rows={4} />
        </Row>
        <Row label="Follow-up due date">
          <TextInput id="s4_followUpDue" type="date" value={data.s4_followUpDue as string} onChange={v => set("s4_followUpDue", v)} />
        </Row>
        <Row label="Assigned case owner" hint="Name and role of the person responsible for managing this case">
          <TextInput id="s4_assignedCaseOwner" placeholder="e.g. Jane Smith — Safeguarding Lead"
            value={data.s4_assignedCaseOwner as string} onChange={v => set("s4_assignedCaseOwner", v)} />
        </Row>
        <Row label="Reviewer notes">
          <Textarea id="s4_reviewerNotes" placeholder="Any additional observations or decisions from the triage review…"
            value={data.s4_reviewerNotes as string} onChange={v => set("s4_reviewerNotes", v)} rows={3} />
        </Row>
      </Card>
    </>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────
export default function Form3Triage({
  initialData,
  onSubmitComplete,
}: {
  initialData?: Partial<FormData>;
  onSubmitComplete?: (data: FormData) => void;
} = {}) {
  const [formData, setFormData] = useState<FormData>(() => ({ ...INITIAL_DATA, ...initialData } as FormData));
  const [current, setCurrent] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [draftMsg, setDraftMsg] = useState(false);

  const set = useCallback((key: string, val: string) => setFormData(prev => ({ ...prev, [key]: val })), []);
  const setArr = useCallback((key: string, val: string[]) => setFormData(prev => ({ ...prev, [key]: val })), []);

  const handleSaveDraft = () => { setDraftMsg(true); setTimeout(() => setDraftMsg(false), 2500); };

  const handleFinalSubmit = () => {
    if (!String(formData.s1_riskLevel ?? "").trim()) {
      window.alert("Please select a risk level.");
      return;
    }
    handleSaveDraft();
    onSubmitComplete?.(formData);
  };

  const sectionProps: SectionProps = { data: formData, set, setArr };
  const sectionComponents = [
    <Section1 {...sectionProps} />,
    <Section2 {...sectionProps} />,
    <Section3 {...sectionProps} />,
    <Section4 {...sectionProps} />,
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#F3F4F8", fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>

      <aside style={{ width: sidebarOpen ? "15rem" : "3.5rem", minWidth: sidebarOpen ? "15rem" : "3.5rem", backgroundColor: "white", borderRight: "1px solid #E2E8F0", display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh", overflowY: "auto", overflowX: "hidden", transition: "width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)", zIndex: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: sidebarOpen ? "space-between" : "center", padding: sidebarOpen ? "0.75rem 0.75rem 0.75rem 1rem" : "0.75rem 0", borderBottom: "1px solid #F1F5F9", minHeight: "3.5rem", gap: "0.5rem" }}>
          {sidebarOpen && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", overflow: "hidden" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
              <div>
                <p style={{ fontSize: "0.6rem", fontWeight: 700, color: "#4F46E5", textTransform: "uppercase", letterSpacing: "0.07em", lineHeight: 1, margin: 0 }}>Duty Manager</p>
                <p style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E293B", lineHeight: 1.3, margin: 0 }}>Triage & Routing</p>
              </div>
            </div>
          )}
          <button onClick={() => setSidebarOpen(o => !o)} title={sidebarOpen ? "Collapse" : "Expand"}
            style={{ width: "1.875rem", height: "1.875rem", borderRadius: "0.5rem", border: "1px solid #E2E8F0", backgroundColor: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#94A3B8", flexShrink: 0 }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#EEF2FF"; (e.currentTarget as HTMLButtonElement).style.color = "#4F46E5"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = "white"; (e.currentTarget as HTMLButtonElement).style.color = "#94A3B8"; }}
          >
            {sidebarOpen ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M14 9l-3 3 3 3"/></svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M13 9l3 3-3 3"/></svg>
            )}
          </button>
        </div>
        <nav style={{ flex: 1, padding: sidebarOpen ? "0.875rem 0.625rem" : "0.875rem 0.375rem" }}>
          {SECTIONS.map((s, i) => {
            const active = i === current;
            return (
              <button key={s.id} onClick={() => setCurrent(i)} title={!sidebarOpen ? s.label : undefined}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: "0.625rem", padding: sidebarOpen ? "0.6rem 0.75rem" : "0.6rem", borderRadius: "0.625rem", marginBottom: "0.125rem", border: "none", cursor: "pointer", justifyContent: sidebarOpen ? "flex-start" : "center", backgroundColor: active ? "#4F46E5" : "transparent", color: active ? "white" : "#475569" }}
                onMouseEnter={e => { if (!active) { (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#F5F3FF"; (e.currentTarget as HTMLButtonElement).style.color = "#4F46E5"; } }}
                onMouseLeave={e => { if (!active) { (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "#475569"; } }}
              >
                <span style={{ width: "1.375rem", height: "1.375rem", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "inherit" }}>{s.lineIcon}</span>
                {sidebarOpen && <span style={{ fontSize: "0.8rem", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.short}</span>}
              </button>
            );
          })}
        </nav>
      </aside>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <header style={{ position: "sticky", top: 0, zIndex: 10, backgroundColor: "rgba(255,255,255,0.92)", backdropFilter: "blur(8px)", borderBottom: "1px solid #E2E8F0", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem 1.5rem", minHeight: "3.5rem" }}>
          <div>
            <span style={{ fontSize: "0.75rem", color: "#94A3B8", fontWeight: 500 }}>{current + 1} / {SECTIONS.length}</span>
            <span style={{ fontSize: "0.75rem", color: "#64748B", marginLeft: "0.5rem", fontWeight: 500 }}>{SECTIONS[current].label}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            {draftMsg && (
              <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "#059669", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                <svg viewBox="0 0 16 16" style={{ width: "0.875rem", height: "0.875rem" }} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M2 8l4 4 8-8"/></svg>
                Draft saved ✓
              </span>
            )}
            <button onClick={handleSaveDraft} style={{ padding: "0.375rem 0.875rem", borderRadius: "0.5rem", border: "1px solid #E2E8F0", backgroundColor: "white", color: "#475569", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}
              onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#F8FAFC"}
              onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = "white"}
            >Save draft</button>
          </div>
        </header>

        <main style={{ flex: 1, padding: "2rem 1.5rem", maxWidth: "48rem", margin: "0 auto", width: "100%" }}>
          <div style={{ marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div style={{ width: "2.75rem", height: "2.75rem", borderRadius: "0.75rem", backgroundColor: "#EEF2FF", display: "flex", alignItems: "center", justifyContent: "center", color: "#4F46E5", flexShrink: 0 }}>
              {SECTIONS[current].lineIcon}
            </div>
            <div>
              <h1 style={{ fontSize: "1.25rem", fontWeight: 700, color: "#1E293B", margin: 0 }}>{SECTIONS[current].label}</h1>
              <p style={{ fontSize: "0.875rem", color: "#64748B", margin: 0 }}>{SECTIONS[current].desc}</p>
            </div>
          </div>

          {sectionComponents[current]}

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "0.5rem", paddingBottom: "2.5rem", marginTop: "0.5rem" }}>
            <button onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0}
              style={{ padding: "0.625rem 1.25rem", borderRadius: "0.75rem", border: "1px solid #E2E8F0", backgroundColor: "white", color: "#475569", fontSize: "0.875rem", fontWeight: 600, cursor: current === 0 ? "not-allowed" : "pointer", opacity: current === 0 ? 0.35 : 1, fontFamily: "inherit" }}>
              ← Previous
            </button>
            <span style={{ fontSize: "0.75rem", color: "#94A3B8", fontWeight: 500 }}>{current + 1} / {SECTIONS.length}</span>
            {current < SECTIONS.length - 1 ? (
              <button onClick={() => setCurrent(c => c + 1)}
                style={{ padding: "0.625rem 1.25rem", borderRadius: "0.75rem", border: "none", backgroundColor: "#4F46E5", color: "white", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", boxShadow: "0 1px 3px rgba(79,70,229,0.3)" }}
                onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#4338CA"}
                onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#4F46E5"}
              >Next →</button>
            ) : (
              <button type="button" onClick={handleFinalSubmit}
                style={{ padding: "0.625rem 1.25rem", borderRadius: "0.75rem", border: "none", backgroundColor: "#059669", color: "white", fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", boxShadow: "0 1px 3px rgba(5,150,105,0.3)" }}
                onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#047857"}
                onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#059669"}
              >Submit triage ✓</button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
