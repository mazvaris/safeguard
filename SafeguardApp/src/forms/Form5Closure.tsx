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
    id: "s1", label: "Outcome", short: "Outcome", icon: "📊",
    desc: "Record whether the concern was substantiated and summarise the outcome",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10"/>
        <line x1="12" y1="20" x2="12" y2="4"/>
        <line x1="6" y1="20" x2="6" y2="14"/>
      </svg>
    ),
  },
  {
    id: "s2", label: "Support Provided", short: "Support", icon: "🛡",
    desc: "What support has been offered to the person, and what care plan changes are needed?",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    ),
  },
  {
    id: "s3", label: "Learning & Improvement", short: "Learning", icon: "💡",
    desc: "What has the service learned, and what improvements will be made?",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
    ),
  },
  {
    id: "s4", label: "Closure", short: "Closure", icon: "✅",
    desc: "Formally close the case with reasons and sign-off",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4"/>
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
      </svg>
    ),
  },
];

const INITIAL_DATA: FormData = {
  s1_substantiation: "", s1_substantiationRationale: "", s1_outcomeSummary: "",
  s2_supportProvided: "", s2_carePlanReviewRequired: "", s2_carePlanReviewNotes: "",
  s3_trainingNeedIdentified: "", s3_trainingDetails: "",
  s3_policyChangeRequired: "", s3_policyDetails: "",
  s3_lessonsLearned: "",
  s4_closureReason: "", s4_notificationsCompleted: "", s4_declaration: "",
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

function SubstantiationPill({ value }: { value: string }) {
  const map: Record<string, { bg: string; text: string; border: string; label: string }> = {
    "Substantiated": { bg: "#FEF2F2", text: "#991B1B", border: "#FECACA", label: "Substantiated" },
    "Unsubstantiated": { bg: "#F0FDF4", text: "#166534", border: "#BBF7D0", label: "Unsubstantiated" },
    "Inconclusive": { bg: "#FFFBEB", text: "#92400E", border: "#FDE68A", label: "Inconclusive" },
    "Not applicable": { bg: "#F8FAFC", text: "#475569", border: "#E2E8F0", label: "Not applicable" },
  };
  const c = map[value];
  if (!c) return null;
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", padding: "0.375rem 0.875rem", borderRadius: "999px", backgroundColor: c.bg, border: `1px solid ${c.border}`, marginTop: "0.75rem" }}>
      <span style={{ width: "0.5rem", height: "0.5rem", borderRadius: "50%", backgroundColor: c.text, display: "inline-block" }} />
      <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: c.text }}>{c.label}</span>
    </div>
  );
}

// ── Section Components ─────────────────────────────────────────────────────
function Section1({ data, set }: SectionProps) {
  return (
    <>
      <Card title="Substantiation decision" badge={1}>
        <Row label="Was the concern substantiated?" required
          hint="Based on the balance of evidence from the investigation">
          <Select id="s1_substantiation" value={data.s1_substantiation as string} onChange={v => set("s1_substantiation", v)}
            options={["Substantiated", "Unsubstantiated", "Inconclusive", "Not applicable"]} />
        </Row>
        {data.s1_substantiation && <SubstantiationPill value={data.s1_substantiation as string} />}
        <div style={{ marginTop: "1.25rem" }}>
          <Row label="Rationale for substantiation decision" required
            hint="Explain the evidence and reasoning that led to this conclusion">
            <Textarea id="s1_substantiationRationale"
              placeholder="Explain why you reached this substantiation conclusion, citing the key evidence…"
              value={data.s1_substantiationRationale as string} onChange={v => set("s1_substantiationRationale", v)} rows={4} />
          </Row>
        </div>
      </Card>

      <Card title="Outcome summary" badge={2}>
        <Row label="Overall outcome summary" required hint="Summarise the outcome of the safeguarding process for the record">
          <Textarea id="s1_outcomeSummary"
            placeholder="Summarise what happened, what was found, and what the outcome is for the person…"
            value={data.s1_outcomeSummary as string} onChange={v => set("s1_outcomeSummary", v)} rows={5} />
        </Row>
      </Card>
    </>
  );
}

function Section2({ data, set }: SectionProps) {
  return (
    <>
      <Card title="Support offered" badge={1}>
        <Row label="What support has been provided to the person?" required
          hint="Include emotional support, practical assistance, referrals, ongoing monitoring">
          <Textarea id="s2_supportProvided"
            placeholder="Describe the support offered and any referrals made…"
            value={data.s2_supportProvided as string} onChange={v => set("s2_supportProvided", v)} rows={4} />
        </Row>
      </Card>

      <Card title="Care plan" badge={2}>
        <Row label="Is a care plan review required as a result of this safeguarding concern?" required>
          <YesNo id="s2_carePlanReviewRequired" value={data.s2_carePlanReviewRequired as string} onChange={v => set("s2_carePlanReviewRequired", v)} />
        </Row>
        {data.s2_carePlanReviewRequired === "Yes" && (
          <Row label="What changes to the care plan are needed?" hint="Describe the specific amendments required">
            <Textarea id="s2_carePlanReviewNotes"
              placeholder="Describe the required care plan changes…"
              value={data.s2_carePlanReviewNotes as string} onChange={v => set("s2_carePlanReviewNotes", v)} rows={3} />
          </Row>
        )}
      </Card>
    </>
  );
}

function Section3({ data, set }: SectionProps) {
  return (
    <>
      <Card title="Training" badge={1}>
        <Row label="Has a staff training need been identified?" required>
          <YesNo id="s3_trainingNeedIdentified" value={data.s3_trainingNeedIdentified as string} onChange={v => set("s3_trainingNeedIdentified", v)} />
        </Row>
        {data.s3_trainingNeedIdentified === "Yes" && (
          <Row label="What training is required, and for whom?">
            <Textarea id="s3_trainingDetails"
              placeholder="Describe the training need, who it applies to, and the expected timescale…"
              value={data.s3_trainingDetails as string} onChange={v => set("s3_trainingDetails", v)} rows={3} />
          </Row>
        )}
      </Card>

      <Card title="Policy or procedure" badge={2}>
        <Row label="Has a policy or procedure change been identified?" required>
          <YesNo id="s3_policyChangeRequired" value={data.s3_policyChangeRequired as string} onChange={v => set("s3_policyChangeRequired", v)} />
        </Row>
        {data.s3_policyChangeRequired === "Yes" && (
          <Row label="What policy or procedure changes are needed?">
            <Textarea id="s3_policyDetails"
              placeholder="Describe the required policy or procedure changes…"
              value={data.s3_policyDetails as string} onChange={v => set("s3_policyDetails", v)} rows={3} />
          </Row>
        )}
      </Card>

      <Card title="Lessons learned" badge={3}>
        <Row label="What has the service learned from this safeguarding concern?"
          hint="What would be done differently? What worked well? How will this inform practice?">
          <Textarea id="s3_lessonsLearned"
            placeholder="Record the key lessons and how they will be applied to improve practice…"
            value={data.s3_lessonsLearned as string} onChange={v => set("s3_lessonsLearned", v)} rows={5} />
        </Row>
      </Card>
    </>
  );
}

function Section4({ data, set }: SectionProps) {
  const declared = data.s4_declaration === "yes";
  return (
    <>
      <Card title="Closure" badge={1}>
        <Row label="Reason for closure" required hint="Explain why the case is being closed at this point">
          <Textarea id="s4_closureReason"
            placeholder="State the reason for closure and confirm that all required actions have been completed or handed over…"
            value={data.s4_closureReason as string} onChange={v => set("s4_closureReason", v)} rows={4} />
        </Row>
        <Row label="Have all required notifications been completed?" required
          hint="Including the original reporter, relevant staff, and external agencies where appropriate">
          <YesNo id="s4_notificationsCompleted" value={data.s4_notificationsCompleted as string} onChange={v => set("s4_notificationsCompleted", v)} />
        </Row>
      </Card>

      <Card title="Closure checklist" badge={2}>
        {[
          "The outcome has been recorded and the substantiation decision is documented",
          "The service user and / or their representative has been informed of the outcome where appropriate",
          "All follow-up actions from the triage have been completed or formally handed over",
          "The care plan has been reviewed or a review has been scheduled if required",
          "Any training needs identified have been logged and communicated to the relevant manager",
          "Any policy changes identified have been raised with the responsible owner",
          "Lessons learned have been recorded for quality improvement purposes",
          "The case record is complete and all documents have been attached",
        ].map((item, i) => (
          <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", padding: "0.75rem 0", borderBottom: i < 7 ? "1px solid #F1F5F9" : "none" }}>
            <div style={{ width: "1.25rem", height: "1.25rem", borderRadius: "50%", backgroundColor: "#EEF2FF", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "0.125rem" }}>
              <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="#4F46E5" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 8l4 4 8-8"/>
              </svg>
            </div>
            <span style={{ fontSize: "0.8125rem", color: "#475569", lineHeight: 1.6 }}>{item}</span>
          </div>
        ))}
      </Card>

      <Card title="Sign-off declaration" badge={3}>
        <label style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", cursor: "pointer" }}>
          <input
            type="checkbox" checked={declared}
            onChange={e => set("s4_declaration", e.target.checked ? "yes" : "")}
            style={{ marginTop: "0.25rem", width: "1.125rem", height: "1.125rem", accentColor: "#4F46E5", flexShrink: 0 }}
          />
          <span style={{ fontSize: "0.875rem", color: "#374151", lineHeight: 1.6 }}>
            I confirm that this safeguarding case has been reviewed, that all required actions have been taken or formally handed over, and that this record is accurate and complete. I am authorised to close this case as Safeguarding Lead.
          </span>
        </label>

        {declared && (
          <div style={{ marginTop: "1rem", padding: "0.875rem 1rem", backgroundColor: "#F0FDF4", border: "1px solid #BBF7D0", borderRadius: "0.75rem", display: "flex", alignItems: "center", gap: "0.625rem" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#065F46" }}>Ready to close — sign-off declaration confirmed</span>
          </div>
        )}
      </Card>
    </>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────
export default function Form5Closure({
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
    if (!String(formData.s1_outcomeSummary ?? "").trim()) {
      window.alert("Please provide an outcome summary.");
      return;
    }
    if (!String(formData.s4_closureReason ?? "").trim()) {
      window.alert("Please record the closure reason.");
      return;
    }
    if (formData.s4_declaration !== "yes") {
      window.alert("Please confirm the sign-off declaration.");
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
                <path d="M9 11l3 3L22 4"/>
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
              </svg>
              <div>
                <p style={{ fontSize: "0.6rem", fontWeight: 700, color: "#4F46E5", textTransform: "uppercase", letterSpacing: "0.07em", lineHeight: 1, margin: 0 }}>Safeguarding Lead</p>
                <p style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E293B", lineHeight: 1.3, margin: 0 }}>Closure</p>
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
              >Close case ✓</button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
