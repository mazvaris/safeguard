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
    id: "s1", label: "Consent", short: "Consent", icon: "📋",
    desc: "Was consent sought to share this concern, and what was the outcome?",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <path d="M9 13l2 2 4-4"/>
      </svg>
    ),
  },
  {
    id: "s2", label: "Mental Capacity", short: "Mental Capacity", icon: "🧠",
    desc: "Is there a concern about the person's capacity to consent to this process?",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
    ),
  },
  {
    id: "s3", label: "Representation & Communication", short: "Representation", icon: "👥",
    desc: "Does the person need an advocate, and are there communication needs to consider?",
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
  },
];

const INITIAL_DATA: FormData = {
  s1_consentSought: "", s1_consentOutcome: "", s1_consentNotObtainedReason: "",
  s2_capacityConcern: "", s2_bestInterestNeeded: "", s2_bestInterestDetails: "",
  s3_advocateNeeded: "", s3_advocateInvolved: "", s3_advocateDetails: "",
  s3_communicationNeeds: "", s3_communicationAdjustments: "",
  s3_involvementPreferences: "",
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
    <input type={type} id={id} placeholder={placeholder} value={value}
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
    <textarea id={id} placeholder={placeholder} value={value} rows={rows}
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
      <select id={id} value={value} onChange={e => onChange(e.target.value)}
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

function InfoBox({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      backgroundColor: "#EEF2FF", border: "1px solid #C7D2FE", borderRadius: "0.75rem",
      padding: "1rem", display: "flex", gap: "0.625rem", alignItems: "flex-start", marginBottom: "1.25rem",
    }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: "0.125rem" }}>
        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      <p style={{ fontSize: "0.8125rem", color: "#3730A3", margin: 0, lineHeight: 1.5 }}>{children}</p>
    </div>
  );
}

// ── Section Components ─────────────────────────────────────────────────────
function Section1({ data, set }: SectionProps) {
  const notObtained = ["Not obtained — person refused", "Not obtained — person lacks capacity", "Not obtained — not yet possible", "Not applicable"].includes(data.s1_consentOutcome as string);
  return (
    <>
      <InfoBox>
        Consent should be considered at the point of raising a concern. Record what was sought, what the person agreed to, and if consent was not possible, why.
      </InfoBox>

      <Card title="Consent to share" badge={1}>
        <Row label="Was consent sought to share this concern?" required>
          <Select id="s1_consentSought" value={data.s1_consentSought as string}
            onChange={v => set("s1_consentSought", v)}
            options={["Yes", "No — not yet attempted", "No — not appropriate in this case"]} />
        </Row>
        {data.s1_consentSought === "Yes" && (
          <Row label="What was the consent outcome?" required>
            <Select id="s1_consentOutcome" value={data.s1_consentOutcome as string}
              onChange={v => set("s1_consentOutcome", v)}
              options={[
                "Consent given — person agrees to sharing",
                "Consent given with conditions",
                "Not obtained — person refused",
                "Not obtained — person lacks capacity",
                "Not obtained — not yet possible",
                "Not applicable",
              ]} />
          </Row>
        )}
        {notObtained && (
          <Row label="Reason consent was not obtained" hint="Explain why consent could not be obtained and what steps were taken">
            <Textarea id="s1_consentNotObtainedReason"
              placeholder="Explain the reason consent was not obtained…"
              value={data.s1_consentNotObtainedReason as string}
              onChange={v => set("s1_consentNotObtainedReason", v)} rows={3} />
          </Row>
        )}
      </Card>
    </>
  );
}

function Section2({ data, set }: SectionProps) {
  return (
    <>
      <InfoBox>
        Under the Mental Capacity Act 2005, a person must be assumed to have capacity unless it is established they do not. If there is reason to doubt capacity for this specific decision, record it here.
      </InfoBox>

      <Card title="Capacity assessment" badge={1}>
        <Row label="Is there a concern about the person's mental capacity relevant to this safeguarding process?" required>
          <YesNo id="s2_capacityConcern" value={data.s2_capacityConcern as string}
            onChange={v => set("s2_capacityConcern", v)} />
        </Row>
        {data.s2_capacityConcern === "Yes" && (
          <Row label="Is a best-interest decision required?" hint="A best-interest decision may be needed if the person cannot consent to the safeguarding process or to sharing information">
            <YesNo id="s2_bestInterestNeeded" value={data.s2_bestInterestNeeded as string}
              onChange={v => set("s2_bestInterestNeeded", v)} />
          </Row>
        )}
        {data.s2_bestInterestNeeded === "Yes" && (
          <Row label="Describe the best-interest decision process" hint="Who was involved, what was considered, and what was decided">
            <Textarea id="s2_bestInterestDetails"
              placeholder="Describe the best-interest process and decision…"
              value={data.s2_bestInterestDetails as string}
              onChange={v => set("s2_bestInterestDetails", v)} rows={4} />
          </Row>
        )}
      </Card>
    </>
  );
}

function Section3({ data, set }: SectionProps) {
  return (
    <>
      <Card title="Advocate or representative" badge={1}>
        <Row label="Does the person need an advocate or representative for this process?" required>
          <YesNo id="s3_advocateNeeded" value={data.s3_advocateNeeded as string}
            onChange={v => set("s3_advocateNeeded", v)} />
        </Row>
        {data.s3_advocateNeeded === "Yes" && (
          <>
            <Row label="Has an advocate or representative been involved at this stage?">
              <YesNo id="s3_advocateInvolved" value={data.s3_advocateInvolved as string}
                onChange={v => set("s3_advocateInvolved", v)} />
            </Row>
            <Row label="Advocate / representative details" hint="Name, role and relationship to the person if known">
              <TextInput id="s3_advocateDetails" placeholder="e.g. IMCA, family member, named advocate…"
                value={data.s3_advocateDetails as string} onChange={v => set("s3_advocateDetails", v)} />
            </Row>
          </>
        )}
      </Card>

      <Card title="Communication needs" badge={2}>
        <Row label="Does the person have communication needs that affect this process?" required>
          <YesNo id="s3_communicationNeeds" value={data.s3_communicationNeeds as string}
            onChange={v => set("s3_communicationNeeds", v)} />
        </Row>
        {data.s3_communicationNeeds === "Yes" && (
          <Row label="What adjustments or support are needed?" hint="e.g. easy-read information, interpreter, alternative format, longer appointment time">
            <Textarea id="s3_communicationAdjustments"
              placeholder="Describe the communication adjustments or support required…"
              value={data.s3_communicationAdjustments as string}
              onChange={v => set("s3_communicationAdjustments", v)} rows={3} />
          </Row>
        )}
      </Card>

      <Card title="Involvement preferences" badge={3}>
        <Row label="Are there any preferences about who should be involved or kept informed?" hint="Record the person's wishes about family, friends, professionals, or other parties">
          <Textarea id="s3_involvementPreferences"
            placeholder="Record any preferences the person has expressed about involvement…"
            value={data.s3_involvementPreferences as string}
            onChange={v => set("s3_involvementPreferences", v)} rows={3} />
        </Row>
      </Card>
    </>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────
export default function Form2ConsentCommunication({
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
    handleSaveDraft();
    onSubmitComplete?.(formData);
  };

  const sectionProps: SectionProps = { data: formData, set, setArr };

  const sectionComponents = [
    <Section1 {...sectionProps} />,
    <Section2 {...sectionProps} />,
    <Section3 {...sectionProps} />,
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#F3F4F8", fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>

      {/* ── Sidebar ── */}
      <aside style={{
        width: sidebarOpen ? "15rem" : "3.5rem", minWidth: sidebarOpen ? "15rem" : "3.5rem",
        backgroundColor: "white", borderRight: "1px solid #E2E8F0",
        display: "flex", flexDirection: "column",
        position: "sticky", top: 0, height: "100vh",
        overflowY: "auto", overflowX: "hidden",
        transition: "width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)",
        zIndex: 20,
      }}>
        <div style={{
          display: "flex", alignItems: "center",
          justifyContent: sidebarOpen ? "space-between" : "center",
          padding: sidebarOpen ? "0.75rem 0.75rem 0.75rem 1rem" : "0.75rem 0",
          borderBottom: "1px solid #F1F5F9", minHeight: "3.5rem", gap: "0.5rem",
        }}>
          {sidebarOpen && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", overflow: "hidden" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <path d="M9 13l2 2 4-4"/>
              </svg>
              <div>
                <p style={{ fontSize: "0.6rem", fontWeight: 700, color: "#4F46E5", textTransform: "uppercase", letterSpacing: "0.07em", lineHeight: 1, margin: 0 }}>Care Worker</p>
                <p style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E293B", lineHeight: 1.3, margin: 0 }}>Consent & Communication</p>
              </div>
            </div>
          )}
          <button onClick={() => setSidebarOpen(o => !o)} title={sidebarOpen ? "Collapse" : "Expand"}
            style={{ width: "1.875rem", height: "1.875rem", borderRadius: "0.5rem", border: "1px solid #E2E8F0", backgroundColor: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#94A3B8", flexShrink: 0 }}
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

        <nav style={{ flex: 1, padding: sidebarOpen ? "0.875rem 0.625rem" : "0.875rem 0.375rem" }}>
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
                }}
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

      {/* ── Main ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <header style={{
          position: "sticky", top: 0, zIndex: 10,
          backgroundColor: "rgba(255,255,255,0.92)", backdropFilter: "blur(8px)",
          borderBottom: "1px solid #E2E8F0",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0.75rem 1.5rem", minHeight: "3.5rem",
        }}>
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
              style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.625rem 1.25rem", borderRadius: "0.75rem", border: "1px solid #E2E8F0", backgroundColor: "white", color: "#475569", fontSize: "0.875rem", fontWeight: 600, cursor: current === 0 ? "not-allowed" : "pointer", opacity: current === 0 ? 0.35 : 1, fontFamily: "inherit" }}>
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
              >Save consent record ✓</button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
