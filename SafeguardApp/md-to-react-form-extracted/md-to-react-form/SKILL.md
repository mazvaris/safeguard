---
name: md-to-react-form
description: >
  Converts a Markdown document that describes a form, checklist, assessment, or
  structured data-collection template into a complete, production-ready multi-page
  React TSX form (.tsx). Use this skill whenever the user uploads or pastes a
  Markdown file and asks for a form, app, or interactive tool based on it — even
  if they say "build a form from this", "turn this into an app", "create a fillable
  version", "make this interactive", or simply share an .md file alongside a UI
  screenshot. Also trigger when the user references a prior form build and wants
  the same output style applied to a new document. This skill covers the full
  pipeline: parsing the MD structure, mapping it to React components, applying the
  visual design system, and outputting a working single-file .tsx ready for
  Claude's live preview sandbox.
---

# MD → React Multi-Page Form Skill

## What This Skill Produces

A single self-contained `.tsx` file that:

- Renders a **multi-page form** where each top-level section of the MD document becomes one page
- Has a **collapsible left sidebar** with a toggle button at the top; expanded state shows the form title + section labels, collapsed state shows only the section line icons
- Has a **sticky top bar** with a **Save Draft** button (always enabled, no validation gate) that shows a "Draft saved ✓" inline confirmation for 2.5 seconds then disappears
- Uses **dropdowns (Select)** for all Yes/No, Yes/No/Partly, rating scales, categorical choices, and enum fields — never radio buttons or naked text inputs for those
- Uses **Textarea** for open narrative / explanation fields
- Uses **TextInput** for short free-text and date fields
- Uses **Checkbox groups** for multi-select option lists
- Shows **conditional fields** that appear only when a parent field has a specific value
- Has **Previous / Next** navigation buttons and a completion button on the last page
- Works **zero-dependency** in Claude's live preview sandbox (no external shadcn, no CDN imports beyond Google Fonts)
- Applies the **visual design system** described below

---

## Visual Design System

Replicate this exactly unless the user supplies a screenshot that contradicts it.

| Token | Value |
|---|---|
| Page background | `#F3F4F8` |
| Card background | `white` |
| Card border | `1px solid` `#E2E8F0` (slate-100) |
| Card border-radius | `1rem` (rounded-2xl) |
| Card shadow | `shadow-sm` |
| Primary accent | `#4F46E5` (indigo-600) |
| Primary hover | `#4338CA` (indigo-700) |
| Success accent | `#059669` (emerald-600) |
| Body font | `DM Sans` via Google Fonts import |
| Body text | `#1E293B` (slate-800) |
| Secondary text | `#475569` (slate-600) |
| Muted text | `#94A3B8` (slate-400) |
| Input border | `#E2E8F0` (slate-200) |
| Input focus ring | `indigo-400` 2px ring |
| Sidebar expanded width | `15rem` |
| Sidebar collapsed width | `3.5rem` |
| Sidebar active item | `backgroundColor: #4F46E5`, `color: white`, `borderRadius: 0.625rem` |
| Sidebar inactive hover | `backgroundColor: #F5F3FF`, `color: #4F46E5` |
| Section heading icon tile | `44×44px`, `borderRadius: 0.75rem`, `backgroundColor: #EEF2FF`, `color: #4F46E5` |

**No progress bar.** Do not add a progress bar to the sidebar or anywhere else.

---

## Step-by-Step Build Process

### Step 1 — Parse the Markdown

Read the uploaded MD file top to bottom. Identify:

1. **Top-level sections** (`## Section N — Title` or `## Title` or numbered headings). Each becomes one sidebar page.
2. **Sub-sections** (`### Sub-heading`) within a page — render as separate `<Card>` components with a numbered badge inside that page.
3. **Tables** — every table row is a form field. The left column is the label; the right column (if it lists options separated by ` / `) defines the dropdown options.
4. **Bullet / checkbox lists** (`- [ ] Option`) — become a `<CheckboxGroup>`.
5. **Narrative prompts** (dash-prefixed plain text lines like `- Explain how…`) — become a `<Textarea>`.
6. **Nested tables inside sub-sections** — treat as a repeating row group; render as a `<Textarea>` with a placeholder describing the expected content (e.g. "Owner | Start date | Review date — one per line").

Derive a short `fieldId` (camelCase, prefixed with section number e.g. `s3_rehabDetails`) for every field. Field IDs must be unique across the whole form.

### Step 2 — Classify Every Field

Apply this classification waterfall:

| Condition | Component |
|---|---|
| Right column contains options separated by ` / ` with 2–8 choices | `<Select>` with those exact options |
| Label contains "Yes / No" anywhere | `<YesNo>` (Select with Yes / No) |
| Label contains "Yes / No / Possibly" | `<Select options={["Yes","No","Possibly"]}>` |
| Label contains "date" or "Date" | `<TextInput type="date">` |
| Right column is blank OR contains placeholder prose | `<TextInput>` for short fields, `<Textarea>` for anything described as "explain", "describe", "summary", "details", "narrative", "analysis", "rationale", "reasoning" |
| Bullet list with checkboxes `- [ ]` | `<CheckboxGroup>` |
| Rating scale (Insignificant / Minor / Moderate / Significant etc.) | `<Select>` |

### Step 3 — Identify Conditional Fields

A field is conditional when:

- Its label begins with "If yes" or "If applicable" or similar
- It logically only applies when a sibling field has a specific value (e.g. "Update Service used?" → "Status check date" only appears when value === "Yes")

Mark these fields with a parent reference and render them wrapped in `{parentValue === "targetValue" && ( … )}`.

### Step 4 — Scaffold the Component File

Use this exact file structure (single `.tsx` file, no imports from external packages except React):

```
// ── Types
// ── Constants  (SECTIONS array with lineIcon JSX, INITIAL_DATA)
// ── Primitive UI components (Label, TextInput, Textarea, Select, YesNo, Row, Card, CheckboxGroup)
// ── Section page components (Section1 … SectionN)
// ── Main App export default
```

#### SECTIONS array

Each section entry **must** include a `lineIcon` property containing an inline SVG element (flat line style, `stroke="currentColor"`, `strokeWidth={1.75}`, `strokeLinecap="round"`, `strokeLinejoin="round"`, no fill). Choose an icon that matches the section subject. The `icon` emoji field is kept for fallback text only and is never rendered in the UI.

```ts
const SECTIONS = [
  {
    id: "s1",
    label: "Full Section Title",
    short: "Short Label",
    icon: "📋",  // fallback only — not rendered in UI
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        {/* appropriate path(s) */}
      </svg>
    ),
  },
  // one entry per top-level section
];
```

**Suggested line icons by subject:**

| Subject | Icon paths |
|---|---|
| Capture / record / clipboard | `<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 12h6M9 16h4"/>` |
| Review / search / inspect | `<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/><path d="M11 8v6M8 11h6"/>` |
| Reflect / comment / notes | `<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>` |
| Respond / action / complete | `<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>` |
| Person / staff / user | `<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>` |
| Risk / warning | `<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>` |
| Information / details | `<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>` |
| Settings / management | `<circle cx="12" cy="12" r="3"/><path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M12 2v2M12 20v2M2 12h2M20 12h2M17.66 17.66l-1.41-1.41M6.34 17.66l1.41-1.41"/>` |
| Date / calendar | `<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>` |
| Support / shield / safety | `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>` |
| Document / file | `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>` |
| Chart / data | `<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>` |

#### FormData type

```ts
type FormData = Record<string, string | boolean | string[]>;
```

All state lives in a single `useState<FormData>` in the root component. Pass `data` and `set` down to each section component.

#### set helper

```ts
const set = useCallback((key: string, value: string) => {
  setFormData(prev => ({ ...prev, [key]: value }));
}, []);
```

For checkbox groups, the setter must handle `string[]` values — do this inline on the section that contains checkboxes rather than through the generic `set`.

### Step 5 — Build Primitive Components

Copy these implementations exactly (they are proven to work in the sandbox):

```tsx
function Label({ children, required }) {
  return (
    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
      {children}{required && <span className="text-indigo-500 ml-1">*</span>}
    </label>
  );
}

function TextInput({ id, placeholder, value, onChange, type = "text" }) {
  return (
    <input type={type} id={id} placeholder={placeholder} value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition" />
  );
}

function Textarea({ id, placeholder, value, onChange, rows = 3 }) {
  return (
    <textarea id={id} placeholder={placeholder} value={value} rows={rows}
      onChange={e => onChange(e.target.value)}
      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition resize-none" />
  );
}

function Select({ id, options, value, onChange, placeholder = "Select…" }) {
  return (
    <div className="relative">
      <select id={id} value={value} onChange={e => onChange(e.target.value)}
        className="w-full appearance-none px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition pr-9 cursor-pointer">
        <option value="">{placeholder}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">▾</span>
    </div>
  );
}

function YesNo({ id, value, onChange }) {
  return <Select id={id} options={["Yes","No"]} value={value} onChange={onChange} />;
}

function Row({ label, children, hint }) {
  return (
    <div className="mb-5">
      <Label>{label}</Label>
      {hint && <p className="text-xs text-slate-400 mb-1.5">{hint}</p>}
      {children}
    </div>
  );
}

function Card({ title, badge, children }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 mb-5">
      {title && (
        <div className="flex items-center gap-3 mb-5">
          {badge !== undefined && (
            <span className="w-8 h-8 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
              {badge}
            </span>
          )}
          <h3 className="font-semibold text-slate-800 text-base">{title}</h3>
        </div>
      )}
      {children}
    </div>
  );
}
```

### Step 6 — Build the Sidebar

The sidebar uses **inline styles only** (not Tailwind responsive classes) so it works reliably in the sandbox. It must be `position: sticky`, `top: 0`, `height: 100vh` — **never `fixed`**. The sidebar starts **expanded** (`sidebarOpen` defaults to `true`).

```tsx
// Root state
const [sidebarOpen, setSidebarOpen] = useState(true);

// Sidebar JSX
<aside style={{
  width: sidebarOpen ? "15rem" : "3.5rem",
  minWidth: sidebarOpen ? "15rem" : "3.5rem",
  backgroundColor: "white",
  borderRight: "1px solid #E2E8F0",
  display: "flex",
  flexDirection: "column",
  position: "sticky",
  top: 0,
  height: "100vh",
  overflowY: "auto",
  overflowX: "hidden",
  transition: "width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)",
}}>

  {/* ── TOP BAR: logo + toggle ── */}
  <div style={{
    display: "flex",
    alignItems: "center",
    justifyContent: sidebarOpen ? "space-between" : "center",
    padding: sidebarOpen ? "0.75rem 0.75rem 0.75rem 1rem" : "0.75rem 0",
    borderBottom: "1px solid #F1F5F9",
    minHeight: "3.5rem",
    gap: "0.5rem",
  }}>
    {/* Logo — only when expanded */}
    {sidebarOpen && (
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", overflow: "hidden" }}>
        {/* Small line icon representing the form topic */}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4F46E5"
          strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
          {/* choose path appropriate to the form's subject */}
        </svg>
        <div>
          <p style={{ fontSize: "0.63rem", fontWeight: 700, color: "#4F46E5",
            textTransform: "uppercase", letterSpacing: "0.07em", lineHeight: 1, margin: 0 }}>
            {/* form category label */}
          </p>
          <p style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E293B", lineHeight: 1.3, margin: 0 }}>
            {/* form name */}
          </p>
        </div>
      </div>
    )}

    {/* Toggle button — always visible, at the top */}
    <button
      onClick={() => setSidebarOpen(o => !o)}
      title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
      style={{
        width: "1.875rem", height: "1.875rem",
        borderRadius: "0.5rem",
        border: "1px solid #E2E8F0",
        backgroundColor: "white",
        cursor: "pointer",
        display: "flex", alignItems: "center", justifyContent: "center",
        color: "#94A3B8",
        flexShrink: 0,
        transition: "background-color 0.15s, color 0.15s",
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#EEF2FF";
        (e.currentTarget as HTMLButtonElement).style.color = "#4F46E5";
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLButtonElement).style.backgroundColor = "white";
        (e.currentTarget as HTMLButtonElement).style.color = "#94A3B8";
      }}
    >
      {/* Panel open/close icon — arrows flip direction based on state */}
      {sidebarOpen ? (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2"/>
          <path d="M9 3v18"/>
          <path d="M14 9l-3 3 3 3"/>
        </svg>
      ) : (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2"/>
          <path d="M9 3v18"/>
          <path d="M13 9l3 3-3 3"/>
        </svg>
      )}
    </button>
  </div>

  {/* ── NAV ── */}
  <nav style={{ flex: 1, padding: sidebarOpen ? "0.875rem 0.625rem" : "0.875rem 0.375rem", overflowY: "auto" }}>
    {SECTIONS.map((s, i) => {
      const active = i === current;
      return (
        <button
          key={s.id}
          onClick={() => setCurrent(i)}
          title={!sidebarOpen ? s.label : undefined}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            gap: "0.625rem",
            padding: sidebarOpen ? "0.6rem 0.75rem" : "0.6rem",
            borderRadius: "0.625rem",
            marginBottom: "0.125rem",
            border: "none",
            cursor: "pointer",
            justifyContent: sidebarOpen ? "flex-start" : "center",
            backgroundColor: active ? "#4F46E5" : "transparent",
            color: active ? "white" : "#475569",
            transition: "background-color 0.15s, color 0.15s",
          }}
          onMouseEnter={e => {
            if (!active) {
              (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#F5F3FF";
              (e.currentTarget as HTMLButtonElement).style.color = "#4F46E5";
            }
          }}
          onMouseLeave={e => {
            if (!active) {
              (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent";
              (e.currentTarget as HTMLButtonElement).style.color = "#475569";
            }
          }}
        >
          {/* Line icon — always shown, inherits button color */}
          <span style={{ width: "1.375rem", height: "1.375rem", display: "flex",
            alignItems: "center", justifyContent: "center", flexShrink: 0, color: "inherit" }}>
            {s.lineIcon}
          </span>
          {/* Label — only when expanded */}
          {sidebarOpen && (
            <span style={{ fontSize: "0.8rem", fontWeight: 500, lineHeight: 1.3,
              whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {s.short}
            </span>
          )}
        </button>
      );
    })}
  </nav>
</aside>
```

**Do not add a progress bar** inside the sidebar or anywhere else.

### Step 7 — Build the Section Page Heading

Each section page opens with a heading tile that uses the section's `lineIcon` in a coloured rounded square — **not an emoji**:

```tsx
{/* Section heading — top of <main> content */}
<div style={{ marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
  <div style={{
    width: "2.75rem", height: "2.75rem",
    borderRadius: "0.75rem",
    backgroundColor: "#EEF2FF",
    display: "flex", alignItems: "center", justifyContent: "center",
    color: "#4F46E5",
    flexShrink: 0,
  }}>
    {SECTIONS[current].lineIcon}
  </div>
  <div>
    <h1 style={{ fontSize: "1.25rem", fontWeight: 700, color: "#1E293B", margin: 0 }}>
      {SECTIONS[current].label}
    </h1>
    <p style={{ fontSize: "0.875rem", color: "#64748B", margin: 0 }}>
      {/* Short description of what this section captures */}
    </p>
  </div>
</div>
```

### Step 8 — Layout Structure

```
<div style="min-h-screen; display:flex; fontFamily: DM Sans; backgroundColor: #F3F4F8">
  <style> Google Fonts DM Sans import </style>

  <aside> {/* sticky, height 100vh, collapsible — see Step 6 */} </aside>

  <div style="flex:1; display:flex; flexDirection:column; minWidth:0">
    <header style="position:sticky; top:0; z-index:10; background:white/90; border-bottom">
      {/* Left: section title + counter */}
      {/* Right: Draft saved message + Save draft button */}
    </header>

    <main style="flex:1; padding; maxWidth:48rem; margin:auto">
      {/* Section icon tile + title — see Step 7 */}
      {sectionComponents[current]}
      {/* Previous / Next / Complete buttons */}
    </main>
  </div>
</div>
```

**No mobile hamburger menu or overlay** — the sidebar is always in the flex layout flow.

### Step 9 — Save Draft Button + Confirmation

```tsx
{/* In header — right side */}
{draftMsg && (
  <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "#059669",
    display: "flex", alignItems: "center", gap: "0.25rem" }}>
    <svg viewBox="0 0 16 16" style={{ width: "0.875rem", height: "0.875rem" }}
      fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 8l4 4 8-8" />
    </svg>
    Draft saved ✓
  </span>
)}
<button onClick={handleSaveDraft}
  className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition">
  Save draft
</button>
```

### Step 10 — Navigation Buttons

```tsx
<div className="flex items-center justify-between pt-2 pb-10 mt-2">
  <button onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0}
    className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none transition">
    ← Previous
  </button>
  <span className="text-xs text-slate-400 font-medium">{current + 1} / {SECTIONS.length}</span>
  {current < SECTIONS.length - 1
    ? <button onClick={() => setCurrent(c => c + 1)}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition">
        Next →
      </button>
    : <button onClick={handleSaveDraft}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition">
        Complete ✓
      </button>
  }
</div>
```

### Step 11 — Google Fonts

Always include this as a `<style>` tag inside the root div, not in a `<head>`:

```tsx
<style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>
```

Apply via inline style on the root element: `style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}`.

---

## Output Rules

1. Output exactly **one `.tsx` file**. No separate CSS files, no separate component files.
2. Do **not** import from `@/components/ui/…` or any shadcn path — the primitives are self-contained.
3. Do **not** use `localStorage` or `sessionStorage` — all state is in-memory React state.
4. Do **not** include `<form>` tags — use `onClick`/`onChange` handlers only.
5. Do **not** add `<html>`, `<head>`, or `<body>` wrapper tags.
6. The component **must** have a `default export`.
7. All props must have default values or be fully typed — no required props on the root export.
8. Use **inline styles** for all sidebar and layout-level elements. Tailwind classes are fine for cards, inputs, buttons, and content.
9. Keep all section component functions above the main export in the same file.
10. The file should be complete and runnable with zero modification.
11. **No progress bar** — do not add one anywhere in the form.
12. **No emoji icons rendered in the UI** — use inline SVG line icons throughout. Emojis stay in the `SECTIONS` array as fallback data only.
13. **No fixed or absolute sidebar** — always `position: sticky`, `top: 0`, `height: 100vh`.
14. **No mobile hamburger or overlay** — sidebar is always present in the flex layout.

---

## Handling Special MD Patterns

### Completion guidance / notes blocks

If the MD ends with a numbered guidance list (e.g. "1. Do not make a decision based on…"), render it as a styled info box on the **last section page**:

```tsx
<div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5">
  <h4 className="font-semibold text-indigo-800 mb-2 text-sm">📌 Completion Guidance</h4>
  <ol className="text-sm text-indigo-700 space-y-1 list-decimal list-inside leading-relaxed">
    <li>…</li>
  </ol>
</div>
```

### Tables with more than two columns

For tables like `| Safeguard | Owner | Start date | Review date |`, render as a `<Textarea>` with placeholder: `"For each entry: Safeguard | Owner | Start date | Review date — one per line"`.

### Sign-off / signature tables

For tables listing signatories (Name | Signature | Date), render each signatory as a card row with Name (`TextInput`) and Date (`TextInput type="date"`) side by side in a two-column grid. Omit a Signature field (not feasible in web form).

### Suggested system fields sections

If the MD contains a section labelled "Suggested system fields…", **skip it** — it is implementation metadata, not a user-facing form section.

### Enum options with "Other"

Always include "Other" as the final option in any Select when the MD lists it.

---

## Naming Conventions

| Element | Convention |
|---|---|
| Section component | `Section1`, `Section2`, … `SectionN` |
| Field IDs | `s{N}_{camelCaseDescriptor}` e.g. `s3_rehabDetails` |
| Checkbox value key | `s{N}_{groupName}_checked` |
| Root export | PascalCase form name derived from the document title |
| File name | `{FormName}.tsx` e.g. `DBSRiskAssessment.tsx` |

---

## Quality Checklist Before Outputting

Go through this mentally before writing the file:

- [ ] Every section in the MD has a corresponding page and sidebar entry
- [ ] Every section in SECTIONS has a `lineIcon` SVG (flat line, `stroke="currentColor"`, no fill)
- [ ] Every table row has a form field
- [ ] Every Yes/No field uses `<YesNo>` (not a plain text input)
- [ ] Every options list uses `<Select>` with the correct options
- [ ] Every narrative/explain field uses `<Textarea>`
- [ ] Every conditional field is wrapped in a conditional render
- [ ] Sidebar is `position: sticky`, NOT `fixed` or `absolute`
- [ ] Sidebar starts expanded (`sidebarOpen` defaults to `true`)
- [ ] Toggle button is at the **top** of the sidebar, in the logo/header row
- [ ] Collapsed sidebar shows line icons only — no labels, no numbers, no progress
- [ ] No progress bar anywhere in the form
- [ ] No emoji icons rendered anywhere in the UI
- [ ] Section page heading uses the line icon in a `#EEF2FF` rounded tile
- [ ] The sidebar lets you jump to any section freely
- [ ] Save draft works without any validation
- [ ] Draft saved ✓ appears for 2.5 s then disappears
- [ ] No mobile hamburger / overlay
- [ ] No external imports (no shadcn, no CDN)
- [ ] Single default export, no required props
- [ ] File is self-contained and runs in Claude's sandbox
