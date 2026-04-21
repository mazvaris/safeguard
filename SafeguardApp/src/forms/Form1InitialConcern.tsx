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
    id: "s1", label: "Concern Details", short: "Concern Details", icon: "📋",
    desc: "How the concern was raised, its source and category",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
        <rect x="8" y="2" width="8" height="4" rx="1"/>
        <path d="M9 12h6M9 16h4"/>
      </svg>
    ),
  },
  {
    id: "s2", label: "Immediate Safety", short: "Immediate Safety", icon: "🛡",
    desc: "Is there immediate danger? Have emergency services been contacted?",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    ),
  },
  {
    id: "s3", label: "Incident Details", short: "Incident", icon: "📅",
    desc: "When and where it happened, and what was seen or heard",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2"/>
        <line x1="16" y1="2" x2="16" y2="6"/>
        <line x1="8" y1="2" x2="8" y2="6"/>
        <line x1="3" y1="10" x2="21" y2="10"/>
      </svg>
    ),
  },
  {
    id: "s4", label: "Harm & Evidence", short: "Harm & Evidence", icon: "📄",
    desc: "Any physical injury observed and evidence attached",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
      </svg>
    ),
  },
  {
    id: "s5", label: "People Involved", short: "People", icon: "👤",
    desc: "Who is alleged to have caused harm, and who else may be at risk",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    ),
  },
  {
    id: "s6", label: "Actions Taken", short: "Actions", icon: "✅",
    desc: "What was done immediately and who has been informed",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4"/>
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
      </svg>
    ),
  },
];

const INITIAL_DATA: FormData = {
  s1_raisedVia: "", s1_source: "", s1_category: [], s1_categoryOther: "",
  s2_immediateDanger: "", s2_safeNow: "", s2_emergencyServices: [], s2_policeInformed: "", s2_medicalInformed: "",
  s3_incidentDate: "", s3_incidentTime: "", s3_timeAccuracy: "", s3_locationType: "",
  s3_concernBasis: [], s3_summary: "", s3_directObservations: "", s3_exactWords: "",
  s4_injuryPresent: "", s4_injuryDetails: "", s4_bodyMapDone: "", s4_evidenceAttached: "",
  s5_allegedSource: "", s5_involvesStaff: "", s5_involvesManagement: "",
  s5_othersAtRisk: "", s5_othersAtRiskDetails: "", s5_witnesses: "", s5_witnessDetailsRecorded: "",
  s6_immediateAction: "", s6_dutyManagerInformed: "", s6_safeguardingLeadInformed: "",
  s6_laPoliceInformed: "", s6_additionalComments: "", s6_declaration: "",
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
    <input
      type={type} id={id} placeholder={placeholder} value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        width: "100%", padding: "0.625rem 0.875rem", borderRadius: "0.5rem",
        border: "1px solid #E2E8F0", backgroundColor: "white", color: "#1E293B",
        fontSize: "0.875rem", boxSizing: "border-box", outline: "none",
        fontFamily: "inherit", transition: "border-color 0.15s, box-shadow 0.15s",
      }}
      onFocus={e => { e.target.style.borderColor = "#818CF8"; e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.15)"; }}
      onBlur={e => { e.target.style.borderColor = "#E2E8F0"; e.target.style.boxShadow = "none"; }}
    />
  );
}

function Textarea({ id, placeholder, value, onChange, rows = 3 }: {
  id: string; placeholder?: string; value: string; onChange: (v: string) => void; rows?: number;
}) {
  return (
    <textarea
      id={id} placeholder={placeholder} value={value} rows={rows}
      onChange={e => onChange(e.target.value)}
      style={{
        width: "100%", padding: "0.625rem 0.875rem", borderRadius: "0.5rem",
        border: "1px solid #E2E8F0", backgroundColor: "white", color: "#1E293B",
        fontSize: "0.875rem", boxSizing: "border-box", outline: "none", resize: "vertical",
        fontFamily: "inherit", transition: "border-color 0.15s, box-shadow 0.15s",
      }}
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
      <select
        id={id} value={value} onChange={e => onChange(e.target.value)}
        style={{
          width: "100%", padding: "0.625rem 2.25rem 0.625rem 0.875rem",
          borderRadius: "0.5rem", border: "1px solid #E2E8F0", backgroundColor: "white",
          color: value ? "#1E293B" : "#94A3B8", fontSize: "0.875rem",
          appearance: "none", cursor: "pointer", outline: "none", fontFamily: "inherit",
          transition: "border-color 0.15s, box-shadow 0.15s",
        }}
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

function YesNoUnknown({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return <Select id={id} options={["Yes", "No", "Unknown"]} value={value} onChange={onChange} />;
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
          <input
            type="checkbox" checked={values.includes(opt)} onChange={() => toggle(opt)}
            style={{ marginTop: "0.125rem", width: "1rem", height: "1rem", accentColor: "#4F46E5", flexShrink: 0 }}
          />
          <span style={{ fontSize: "0.875rem", color: "#374151", lineHeight: 1.5 }}>{opt}</span>
        </label>
      ))}
    </div>
  );
}

function Row({ label, hint, required, children }: {
  label: string; hint?: string; required?: boolean; children: React.ReactNode;
}) {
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
    <div style={{
      backgroundColor: "white", border: "1px solid #E2E8F0", borderRadius: "1rem",
      boxShadow: "0 1px 3px rgba(0,0,0,0.06)", padding: "1.5rem", marginBottom: "1.25rem",
    }}>
      {title && (
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem" }}>
          {badge !== undefined && (
            <span style={{
              width: "2rem", height: "2rem", borderRadius: "50%", backgroundColor: "#4F46E5",
              color: "white", fontSize: "0.75rem", fontWeight: 700,
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>{badge}</span>
          )}
          <h3 style={{ fontWeight: 600, color: "#1E293B", fontSize: "0.9375rem", margin: 0 }}>{title}</h3>
        </div>
      )}
      {children}
    </div>
  );
}

// ── Section Components ─────────────────────────────────────────────────────
function Section1({ data, set, setArr }: SectionProps) {
  const category = (data.s1_category as string[]) || [];
  return (
    <>
      <Card title="How the concern was raised" badge={1}>
        <Row label="How was this concern raised?" required>
          <Select id="s1_raisedVia" value={data.s1_raisedVia as string}
            onChange={v => set("s1_raisedVia", v)}
            options={["Phone", "In person", "Written report", "Email", "Via a third party", "Other"]} />
        </Row>
        <Row label="Source of the concern" required hint="Who or what prompted this concern to be raised?">
          <Select id="s1_source" value={data.s1_source as string}
            onChange={v => set("s1_source", v)}
            options={["Service user disclosure", "Staff observation", "Family / representative", "Professional / agency", "Anonymous", "Complaint", "Incident record", "Whistleblowing", "Other"]} />
        </Row>
      </Card>

      <Card title="Category of concern" badge={2}>
        <Row label="Concern category" required hint="Select all that apply">
          <CheckboxGroup
            options={[
              "Physical abuse", "Sexual abuse", "Psychological / emotional abuse",
              "Neglect / acts of omission", "Financial / material abuse",
              "Discriminatory abuse", "Organisational / institutional abuse",
              "Domestic abuse", "Self-neglect", "Modern slavery",
              "Restrictive practice concern", "Medication-related concern", "Other",
            ]}
            values={category}
            onChange={v => setArr("s1_category", v)}
          />
        </Row>
        {category.includes("Other") && (
          <Row label="Other category — please describe">
            <Textarea id="s1_categoryOther" placeholder="Describe the concern category…"
              value={data.s1_categoryOther as string} onChange={v => set("s1_categoryOther", v)} />
          </Row>
        )}
      </Card>
    </>
  );
}

function Section2({ data, set, setArr }: SectionProps) {
  const emergencyServices = (data.s2_emergencyServices as string[]) || [];
  const emergencyCalled = emergencyServices.length > 0 && !emergencyServices.includes("None called");
  return (
    <>
      <Card title="Current safety" badge={1}>
        <Row label="Is there immediate danger?" required>
          <YesNo id="s2_immediateDanger" value={data.s2_immediateDanger as string}
            onChange={v => set("s2_immediateDanger", v)} />
        </Row>
        <Row label="Is the person currently safe?" required>
          <YesNoUnknown id="s2_safeNow" value={data.s2_safeNow as string}
            onChange={v => set("s2_safeNow", v)} />
        </Row>
      </Card>

      <Card title="Emergency services" badge={2}>
        <Row label="Emergency services needed or contacted" hint="Select all that apply">
          <CheckboxGroup
            options={["Police", "Ambulance", "Fire service", "None called"]}
            values={emergencyServices}
            onChange={v => setArr("s2_emergencyServices", v)}
          />
        </Row>
        {emergencyCalled && (
          <>
            <Row label="Has police been informed?">
              <YesNo id="s2_policeInformed" value={data.s2_policeInformed as string}
                onChange={v => set("s2_policeInformed", v)} />
            </Row>
            <Row label="Has urgent medical support been informed?">
              <YesNo id="s2_medicalInformed" value={data.s2_medicalInformed as string}
                onChange={v => set("s2_medicalInformed", v)} />
            </Row>
          </>
        )}
      </Card>
    </>
  );
}

function Section3({ data, set, setArr }: SectionProps) {
  const concernBasis = (data.s3_concernBasis as string[]) || [];
  return (
    <>
      <Card title="When and where" badge={1}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <Row label="Date of incident / concern" required>
            <TextInput id="s3_incidentDate" type="date" value={data.s3_incidentDate as string}
              onChange={v => set("s3_incidentDate", v)} />
          </Row>
          <Row label="Approximate time">
            <TextInput id="s3_incidentTime" type="time" value={data.s3_incidentTime as string}
              onChange={v => set("s3_incidentTime", v)} />
          </Row>
        </div>
        <Row label="Is the time exact or approximate?">
          <Select id="s3_timeAccuracy" value={data.s3_timeAccuracy as string}
            onChange={v => set("s3_timeAccuracy", v)}
            options={["Exact", "Approximate", "Unknown"]} />
        </Row>
        <Row label="Location type" required>
          <Select id="s3_locationType" value={data.s3_locationType as string}
            onChange={v => set("s3_locationType", v)}
            options={["Service user's home", "Residential care home", "Day service", "Community / public place", "Hospital", "Workplace", "Other"]} />
        </Row>
      </Card>

      <Card title="Nature of the concern" badge={2}>
        <Row label="How was the concern identified?" hint="Select all that apply" required>
          <CheckboxGroup
            options={["Witnessed directly", "Disclosed by the person", "Suspected", "Found / discovered", "Reported by another person"]}
            values={concernBasis}
            onChange={v => setArr("s3_concernBasis", v)}
          />
        </Row>
      </Card>

      <Card title="What happened" badge={3}>
        <Row label="Summary of concern" required hint="Brief description of the safeguarding concern">
          <Textarea id="s3_summary" placeholder="Summarise the concern in your own words…"
            value={data.s3_summary as string} onChange={v => set("s3_summary", v)} rows={4} />
        </Row>
        <Row label="What was seen or heard directly?" hint="Describe exactly what you observed">
          <Textarea id="s3_directObservations" placeholder="Describe what you directly saw or heard…"
            value={data.s3_directObservations as string} onChange={v => set("s3_directObservations", v)} rows={3} />
        </Row>
        <Row label="Exact words used by the person" hint="Record verbatim if disclosed — use quotation marks">
          <Textarea id="s3_exactWords" placeholder={'Record the person\'s exact words here…'}
            value={data.s3_exactWords as string} onChange={v => set("s3_exactWords", v)} rows={3} />
        </Row>
      </Card>
    </>
  );
}

function Section4({ data, set }: SectionProps) {
  return (
    <>
      <Card title="Physical injury" badge={1}>
        <Row label="Has any injury been observed?" required>
          <YesNo id="s4_injuryPresent" value={data.s4_injuryPresent as string}
            onChange={v => set("s4_injuryPresent", v)} />
        </Row>
        {data.s4_injuryPresent === "Yes" && (
          <Row label="Describe the injury" hint="Location, appearance, size, colour — be specific">
            <Textarea id="s4_injuryDetails" placeholder="Describe the injury in detail…"
              value={data.s4_injuryDetails as string} onChange={v => set("s4_injuryDetails", v)} rows={3} />
          </Row>
        )}
        <Row label="Has a body map been completed?" hint="Complete the body map to record injury locations">
          <YesNo id="s4_bodyMapDone" value={data.s4_bodyMapDone as string}
            onChange={v => set("s4_bodyMapDone", v)} />
        </Row>
      </Card>

      <Card title="Evidence" badge={2}>
        <Row label="Have photos or documents been attached?">
          <YesNo id="s4_evidenceAttached" value={data.s4_evidenceAttached as string}
            onChange={v => set("s4_evidenceAttached", v)} />
        </Row>
        {data.s4_evidenceAttached === "Yes" && (
          <div style={{
            backgroundColor: "#F8FAFC", border: "1px dashed #CBD5E1", borderRadius: "0.75rem",
            padding: "1.25rem", textAlign: "center", color: "#94A3B8", fontSize: "0.875rem",
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" style={{ margin: "0 auto 0.5rem", display: "block", color: "#CBD5E1" }}>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            File upload will be available in the case record after submission
          </div>
        )}
      </Card>
    </>
  );
}

function Section5({ data, set }: SectionProps) {
  return (
    <>
      <Card title="Alleged source of harm" badge={1}>
        <Row label="Who is alleged to have caused the harm?" required>
          <Select id="s5_allegedSource" value={data.s5_allegedSource as string}
            onChange={v => set("s5_allegedSource", v)}
            options={["Staff member", "Agency / bank worker", "Manager", "Family member / visitor", "Other service user", "External professional", "The person themselves (self-neglect)", "Unknown", "Other"]} />
        </Row>
        <Row label="Does the allegation involve a staff member?" required>
          <YesNo id="s5_involvesStaff" value={data.s5_involvesStaff as string}
            onChange={v => set("s5_involvesStaff", v)} />
        </Row>
        <Row label="Does the allegation involve management or provider leadership?" required
          hint="If Yes, this concern will be routed separately to ensure impartial review">
          <YesNo id="s5_involvesManagement" value={data.s5_involvesManagement as string}
            onChange={v => set("s5_involvesManagement", v)} />
        </Row>
        {data.s5_involvesManagement === "Yes" && (
          <div style={{
            backgroundColor: "#FFF7ED", border: "1px solid #FED7AA", borderRadius: "0.75rem",
            padding: "1rem", display: "flex", gap: "0.625rem", alignItems: "flex-start",
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EA580C" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: "0.125rem" }}>
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            <p style={{ fontSize: "0.8125rem", color: "#9A3412", margin: 0, lineHeight: 1.5 }}>
              This concern will be escalated directly to the Safeguarding Lead, bypassing local management, to ensure an impartial review.
            </p>
          </div>
        )}
      </Card>

      <Card title="Others at risk" badge={2}>
        <Row label="Are other people potentially at risk?" required>
          <YesNo id="s5_othersAtRisk" value={data.s5_othersAtRisk as string}
            onChange={v => set("s5_othersAtRisk", v)} />
        </Row>
        {data.s5_othersAtRisk === "Yes" && (
          <Row label="Provide details of others who may be at risk">
            <Textarea id="s5_othersAtRiskDetails" placeholder="Who else may be affected and why…"
              value={data.s5_othersAtRiskDetails as string} onChange={v => set("s5_othersAtRiskDetails", v)} rows={3} />
          </Row>
        )}
      </Card>

      <Card title="Witnesses" badge={3}>
        <Row label="Were there any witnesses?">
          <YesNo id="s5_witnesses" value={data.s5_witnesses as string}
            onChange={v => set("s5_witnesses", v)} />
        </Row>
        {data.s5_witnesses === "Yes" && (
          <Row label="Have witness details been recorded?">
            <YesNo id="s5_witnessDetailsRecorded" value={data.s5_witnessDetailsRecorded as string}
              onChange={v => set("s5_witnessDetailsRecorded", v)} />
          </Row>
        )}
      </Card>
    </>
  );
}

function Section6({ data, set }: SectionProps) {
  const declared = data.s6_declaration === "yes";
  return (
    <>
      <Card title="Immediate response" badge={1}>
        <Row label="What immediate action was taken?" required hint="Include any steps taken to keep the person safe">
          <Textarea id="s6_immediateAction" placeholder="Describe the immediate action taken…"
            value={data.s6_immediateAction as string} onChange={v => set("s6_immediateAction", v)} rows={4} />
        </Row>
      </Card>

      <Card title="Who has been informed" badge={2}>
        <Row label="Has the duty manager been informed?" required>
          <YesNo id="s6_dutyManagerInformed" value={data.s6_dutyManagerInformed as string}
            onChange={v => set("s6_dutyManagerInformed", v)} />
        </Row>
        <Row label="Has the safeguarding lead been informed?">
          <YesNo id="s6_safeguardingLeadInformed" value={data.s6_safeguardingLeadInformed as string}
            onChange={v => set("s6_safeguardingLeadInformed", v)} />
        </Row>
        <Row label="Has the local authority or police already been contacted by you?">
          <YesNo id="s6_laPoliceInformed" value={data.s6_laPoliceInformed as string}
            onChange={v => set("s6_laPoliceInformed", v)} />
        </Row>
      </Card>

      <Card title="Additional information" badge={3}>
        <Row label="Additional comments">
          <Textarea id="s6_additionalComments" placeholder="Any other relevant information…"
            value={data.s6_additionalComments as string} onChange={v => set("s6_additionalComments", v)} rows={3} />
        </Row>
      </Card>

      <Card title="Declaration" badge={4}>
        <label style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", cursor: "pointer" }}>
          <input
            type="checkbox" checked={declared}
            onChange={e => set("s6_declaration", e.target.checked ? "yes" : "")}
            style={{ marginTop: "0.25rem", width: "1.125rem", height: "1.125rem", accentColor: "#4F46E5", flexShrink: 0 }}
          />
          <span style={{ fontSize: "0.875rem", color: "#374151", lineHeight: 1.6 }}>
            I confirm that the information recorded above is accurate and complete to the best of my knowledge. I understand this record will be used to investigate and manage this safeguarding concern.
          </span>
        </label>
      </Card>
    </>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────
export default function Form1InitialConcern({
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

  const set = useCallback((key: string, val: string) => {
    setFormData(prev => ({ ...prev, [key]: val }));
  }, []);

  const setArr = useCallback((key: string, val: string[]) => {
    setFormData(prev => ({ ...prev, [key]: val }));
  }, []);

  const handleSaveDraft = () => {
    setDraftMsg(true);
    setTimeout(() => setDraftMsg(false), 2500);
  };

  const handleFinalSubmit = () => {
    if (!String(formData.s3_summary ?? "").trim()) {
      window.alert("Please provide a summary of the concern.");
      return;
    }
    if (formData.s6_declaration !== "yes") {
      window.alert("Please confirm the declaration to continue.");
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
    <Section5 {...sectionProps} />,
    <Section6 {...sectionProps} />,
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#F3F4F8", fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>

      {/* ── Sidebar ── */}
      <aside style={{
        width: sidebarOpen ? "15rem" : "3.5rem",
        minWidth: sidebarOpen ? "15rem" : "3.5rem",
        backgroundColor: "white",
        borderRight: "1px solid #E2E8F0",
        display: "flex", flexDirection: "column",
        position: "sticky", top: 0, height: "100vh",
        overflowY: "auto", overflowX: "hidden",
        transition: "width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)",
        zIndex: 20,
      }}>
        {/* Logo + Toggle */}
        <div style={{
          display: "flex", alignItems: "center",
          justifyContent: sidebarOpen ? "space-between" : "center",
          padding: sidebarOpen ? "0.75rem 0.75rem 0.75rem 1rem" : "0.75rem 0",
          borderBottom: "1px solid #F1F5F9", minHeight: "3.5rem", gap: "0.5rem",
        }}>
          {sidebarOpen && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", overflow: "hidden" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              <div>
                <p style={{ fontSize: "0.6rem", fontWeight: 700, color: "#4F46E5", textTransform: "uppercase", letterSpacing: "0.07em", lineHeight: 1, margin: 0 }}>Care Worker</p>
                <p style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E293B", lineHeight: 1.3, margin: 0 }}>Initial Concern</p>
              </div>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(o => !o)}
            title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            style={{
              width: "1.875rem", height: "1.875rem", borderRadius: "0.5rem",
              border: "1px solid #E2E8F0", backgroundColor: "white", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#94A3B8", flexShrink: 0, transition: "background-color 0.15s, color 0.15s",
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#EEF2FF"; (e.currentTarget as HTMLButtonElement).style.color = "#4F46E5"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = "white"; (e.currentTarget as HTMLButtonElement).style.color = "#94A3B8"; }}
          >
            {sidebarOpen ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M14 9l-3 3 3 3"/>
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M13 9l3 3-3 3"/>
              </svg>
            )}
          </button>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: sidebarOpen ? "0.875rem 0.625rem" : "0.875rem 0.375rem", overflowY: "auto" }}>
          {SECTIONS.map((s, i) => {
            const active = i === current;
            return (
              <button key={s.id} onClick={() => setCurrent(i)} title={!sidebarOpen ? s.label : undefined}
                style={{
                  width: "100%", display: "flex", alignItems: "center", gap: "0.625rem",
                  padding: sidebarOpen ? "0.6rem 0.75rem" : "0.6rem",
                  borderRadius: "0.625rem", marginBottom: "0.125rem", border: "none", cursor: "pointer",
                  justifyContent: sidebarOpen ? "flex-start" : "center",
                  backgroundColor: active ? "#4F46E5" : "transparent",
                  color: active ? "white" : "#475569",
                  transition: "background-color 0.15s, color 0.15s",
                }}
                onMouseEnter={e => { if (!active) { (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#F5F3FF"; (e.currentTarget as HTMLButtonElement).style.color = "#4F46E5"; } }}
                onMouseLeave={e => { if (!active) { (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "#475569"; } }}
              >
                <span style={{ width: "1.375rem", height: "1.375rem", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "inherit" }}>
                  {s.lineIcon}
                </span>
                {sidebarOpen && (
                  <span style={{ fontSize: "0.8rem", fontWeight: 500, lineHeight: 1.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {s.short}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* ── Main content ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Header */}
        <header style={{
          position: "sticky", top: 0, zIndex: 10,
          backgroundColor: "rgba(255,255,255,0.92)", backdropFilter: "blur(8px)",
          borderBottom: "1px solid #E2E8F0",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0.75rem 1.5rem", minHeight: "3.5rem", gap: "1rem",
        }}>
          <div>
            <span style={{ fontSize: "0.75rem", color: "#94A3B8", fontWeight: 500 }}>
              {current + 1} / {SECTIONS.length}
            </span>
            <span style={{ fontSize: "0.75rem", color: "#64748B", marginLeft: "0.5rem", fontWeight: 500 }}>
              {SECTIONS[current].label}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            {draftMsg && (
              <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "#059669", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                <svg viewBox="0 0 16 16" style={{ width: "0.875rem", height: "0.875rem" }} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 8l4 4 8-8"/>
                </svg>
                Draft saved ✓
              </span>
            )}
            <button onClick={handleSaveDraft} style={{
              padding: "0.375rem 0.875rem", borderRadius: "0.5rem", border: "1px solid #E2E8F0",
              backgroundColor: "white", color: "#475569", fontSize: "0.8rem", fontWeight: 600,
              cursor: "pointer", fontFamily: "inherit", transition: "background-color 0.15s",
            }}
              onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#F8FAFC"}
              onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = "white"}
            >
              Save draft
            </button>
          </div>
        </header>

        {/* Content */}
        <main style={{ flex: 1, padding: "2rem 1.5rem", maxWidth: "48rem", margin: "0 auto", width: "100%" }}>
          {/* Section heading */}
          <div style={{ marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div style={{
              width: "2.75rem", height: "2.75rem", borderRadius: "0.75rem",
              backgroundColor: "#EEF2FF", display: "flex", alignItems: "center", justifyContent: "center",
              color: "#4F46E5", flexShrink: 0,
            }}>
              {SECTIONS[current].lineIcon}
            </div>
            <div>
              <h1 style={{ fontSize: "1.25rem", fontWeight: 700, color: "#1E293B", margin: 0 }}>
                {SECTIONS[current].label}
              </h1>
              <p style={{ fontSize: "0.875rem", color: "#64748B", margin: 0 }}>
                {SECTIONS[current].desc}
              </p>
            </div>
          </div>

          {sectionComponents[current]}

          {/* Navigation */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "0.5rem", paddingBottom: "2.5rem", marginTop: "0.5rem" }}>
            <button
              onClick={() => setCurrent(c => Math.max(0, c - 1))}
              disabled={current === 0}
              style={{
                display: "flex", alignItems: "center", gap: "0.5rem",
                padding: "0.625rem 1.25rem", borderRadius: "0.75rem",
                border: "1px solid #E2E8F0", backgroundColor: "white",
                color: "#475569", fontSize: "0.875rem", fontWeight: 600,
                cursor: current === 0 ? "not-allowed" : "pointer",
                opacity: current === 0 ? 0.35 : 1,
                fontFamily: "inherit", transition: "background-color 0.15s",
              }}
            >
              ← Previous
            </button>
            <span style={{ fontSize: "0.75rem", color: "#94A3B8", fontWeight: 500 }}>
              {current + 1} / {SECTIONS.length}
            </span>
            {current < SECTIONS.length - 1 ? (
              <button
                onClick={() => setCurrent(c => c + 1)}
                style={{
                  display: "flex", alignItems: "center", gap: "0.5rem",
                  padding: "0.625rem 1.25rem", borderRadius: "0.75rem",
                  border: "none", backgroundColor: "#4F46E5",
                  color: "white", fontSize: "0.875rem", fontWeight: 600,
                  cursor: "pointer", fontFamily: "inherit",
                  boxShadow: "0 1px 3px rgba(79,70,229,0.3)",
                  transition: "background-color 0.15s",
                }}
                onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#4338CA"}
                onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#4F46E5"}
              >
                Next →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalSubmit}
                style={{
                  display: "flex", alignItems: "center", gap: "0.5rem",
                  padding: "0.625rem 1.25rem", borderRadius: "0.75rem",
                  border: "none", backgroundColor: "#059669",
                  color: "white", fontSize: "0.875rem", fontWeight: 600,
                  cursor: "pointer", fontFamily: "inherit",
                  boxShadow: "0 1px 3px rgba(5,150,105,0.3)",
                  transition: "background-color 0.15s",
                }}
                onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#047857"}
                onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#059669"}
              >
                Submit concern ✓
              </button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
