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
    id: "s1", label: "Enquiry Overview", short: "Overview", icon: "📋",
    desc: "Record the scope and starting point of the investigation",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
        <rect x="8" y="2" width="8" height="4" rx="1"/>
        <path d="M9 12h6M9 16h4"/>
      </svg>
    ),
  },
  {
    id: "s2", label: "Interviews & Evidence", short: "Interviews", icon: "🔍",
    desc: "Who was interviewed and what evidence was gathered",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/>
        <path d="m21 21-4.35-4.35"/>
        <path d="M11 8v6M8 11h6"/>
      </svg>
    ),
  },
  {
    id: "s3", label: "Findings", short: "Findings", icon: "📝",
    desc: "What the investigation found, including any patterns identified",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
    ),
  },
  {
    id: "s4", label: "Multi-agency & Referral", short: "Multi-agency", icon: "🤝",
    desc: "Involvement of other agencies and referral outcomes",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
  },
  {
    id: "s5", label: "Recommendations", short: "Recommendations", icon: "✅",
    desc: "Risk level at close of enquiry and recommended next actions",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4"/>
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
      </svg>
    ),
  },
];

const INITIAL_DATA: FormData = {
  s1_investigationStart: "", s1_enquirySummary: "",
  s2_peopleInterviewed: "", s2_evidenceReviewed: "",
  s3_findings: "", s3_patternsIdentified: "", s3_patternDetails: "",
  s4_multiAgencyInvolvement: "", s4_agencyDetails: "", s4_referralOutcome: "",
  s5_riskAtClose: "", s5_recommendedActions: "", s5_investigationNotes: "",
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

// ── Section Components ─────────────────────────────────────────────────────
function Section1({ data, set }: SectionProps) {
  return (
    <Card title="Investigation scope" badge={1}>
      <Row label="Investigation start date" required>
        <TextInput id="s1_investigationStart" type="date" value={data.s1_investigationStart as string} onChange={v => set("s1_investigationStart", v)} />
      </Row>
      <Row label="Enquiry summary" required hint="Outline the scope and purpose of this investigation">
        <Textarea id="s1_enquirySummary" placeholder="Describe what this investigation set out to establish and how it was conducted…"
          value={data.s1_enquirySummary as string} onChange={v => set("s1_enquirySummary", v)} rows={5} />
      </Row>
    </Card>
  );
}

function Section2({ data, set }: SectionProps) {
  return (
    <>
      <Card title="People interviewed" badge={1}>
        <Row label="Who was interviewed during the investigation?" required
          hint="List each person with their role or relationship — one per line">
          <Textarea id="s2_peopleInterviewed"
            placeholder="e.g.&#10;Service user — interviewed 2026-04-10&#10;Staff member (job title) — interviewed 2026-04-11&#10;Family member — interviewed 2026-04-12"
            value={data.s2_peopleInterviewed as string} onChange={v => set("s2_peopleInterviewed", v)} rows={5} />
        </Row>
      </Card>

      <Card title="Evidence reviewed" badge={2}>
        <Row label="What evidence was gathered and reviewed?" required
          hint="Include records reviewed, documents examined, photos, witness statements, care records, etc.">
          <Textarea id="s2_evidenceReviewed"
            placeholder="e.g.&#10;- Body map completed on 2026-04-09&#10;- Care records for the period 01–09 April 2026&#10;- CCTV footage from service location&#10;- Written statement from senior carer"
            value={data.s2_evidenceReviewed as string} onChange={v => set("s2_evidenceReviewed", v)} rows={5} />
        </Row>
      </Card>
    </>
  );
}

function Section3({ data, set }: SectionProps) {
  return (
    <>
      <Card title="Investigation findings" badge={1}>
        <Row label="What did the investigation find?" required hint="Set out the key findings clearly and factually">
          <Textarea id="s3_findings" placeholder="Describe the findings of the investigation…"
            value={data.s3_findings as string} onChange={v => set("s3_findings", v)} rows={6} />
        </Row>
      </Card>

      <Card title="Patterns" badge={2}>
        <Row label="Were any patterns, themes or repeat concerns identified?" required>
          <YesNo id="s3_patternsIdentified" value={data.s3_patternsIdentified as string} onChange={v => set("s3_patternsIdentified", v)} />
        </Row>
        {data.s3_patternsIdentified === "Yes" && (
          <Row label="Describe the pattern or theme identified"
            hint="Include dates, frequency, similarity to previous incidents, or links to specific staff, locations, or time periods">
            <Textarea id="s3_patternDetails" placeholder="Describe the pattern or theme…"
              value={data.s3_patternDetails as string} onChange={v => set("s3_patternDetails", v)} rows={4} />
          </Row>
        )}
      </Card>
    </>
  );
}

function Section4({ data, set }: SectionProps) {
  return (
    <>
      <Card title="Multi-agency involvement" badge={1}>
        <Row label="Were other agencies involved in this investigation?" required>
          <YesNo id="s4_multiAgencyInvolvement" value={data.s4_multiAgencyInvolvement as string} onChange={v => set("s4_multiAgencyInvolvement", v)} />
        </Row>
        {data.s4_multiAgencyInvolvement === "Yes" && (
          <Row label="Agency involvement details" hint="Name of agency, their role in the investigation, and key decisions or actions">
            <Textarea id="s4_agencyDetails" placeholder="Describe the involvement of each agency…"
              value={data.s4_agencyDetails as string} onChange={v => set("s4_agencyDetails", v)} rows={4} />
          </Row>
        )}
      </Card>

      <Card title="Referral outcome" badge={2}>
        <Row label="What was the outcome of any external referral?" hint="Leave blank if no referral was made">
          <Textarea id="s4_referralOutcome"
            placeholder="Describe the outcome of the referral to the local authority, police or other agency…"
            value={data.s4_referralOutcome as string} onChange={v => set("s4_referralOutcome", v)} rows={4} />
        </Row>
      </Card>
    </>
  );
}

function Section5({ data, set }: SectionProps) {
  return (
    <>
      <Card title="Risk at close of enquiry" badge={1}>
        <Row label="What is the assessed risk level at the close of this enquiry?" required>
          <Select id="s5_riskAtClose" value={data.s5_riskAtClose as string} onChange={v => set("s5_riskAtClose", v)}
            options={["Low — risk reduced, no ongoing concern", "Medium — ongoing monitoring required", "High — further action required", "Critical — immediate referral or escalation needed"]} />
        </Row>
      </Card>

      <Card title="Recommended actions" badge={2}>
        <Row label="What actions are recommended following this investigation?" required
          hint="These will inform the Safeguarding Lead's closure decision">
          <Textarea id="s5_recommendedActions"
            placeholder="e.g.&#10;1. Update service user's care plan to reflect new risk factors&#10;2. Disciplinary process initiated for staff member involved&#10;3. Additional staff training on medication management&#10;4. Review visit frequency for the next 4 weeks"
            value={data.s5_recommendedActions as string} onChange={v => set("s5_recommendedActions", v)} rows={5} />
        </Row>
        <Row label="Investigator notes" hint="Any additional context, limitations of the investigation, or items for the Safeguarding Lead's attention">
          <Textarea id="s5_investigationNotes" placeholder="Additional notes for the Safeguarding Lead…"
            value={data.s5_investigationNotes as string} onChange={v => set("s5_investigationNotes", v)} rows={3} />
        </Row>
      </Card>
    </>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────
export default function Form4Investigation({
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
    if (!String(formData.s3_findings ?? "").trim()) {
      window.alert("Please record the investigation findings.");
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
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#F3F4F8", fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>

      <aside style={{ width: sidebarOpen ? "15rem" : "3.5rem", minWidth: sidebarOpen ? "15rem" : "3.5rem", backgroundColor: "white", borderRight: "1px solid #E2E8F0", display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh", overflowY: "auto", overflowX: "hidden", transition: "width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)", zIndex: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: sidebarOpen ? "space-between" : "center", padding: sidebarOpen ? "0.75rem 0.75rem 0.75rem 1rem" : "0.75rem 0", borderBottom: "1px solid #F1F5F9", minHeight: "3.5rem", gap: "0.5rem" }}>
          {sidebarOpen && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", overflow: "hidden" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <div>
                <p style={{ fontSize: "0.6rem", fontWeight: 700, color: "#4F46E5", textTransform: "uppercase", letterSpacing: "0.07em", lineHeight: 1, margin: 0 }}>Investigator</p>
                <p style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E293B", lineHeight: 1.3, margin: 0 }}>Investigation</p>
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
              >Submit investigation ✓</button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
