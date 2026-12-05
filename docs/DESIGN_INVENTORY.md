# Design Inventory — Scopely

**Source:** `/designs/stitch_scopely_ai_scope_clarifier`
**Format:** Seven standalone HTML exports (Tailwind CDN + embedded Tailwind config), one Markdown design system.
**Inspection date:** 2026-12-05

## 1. Inventory summary

| # | Screen | Folder | File size | Designed viewport | Implementation route |
| --- | --- | --- | --- | --- | --- |
| 0 | Design system | root | 12 KB | — | Tokens in `tailwind.config.ts`, `globals.css` |
| 1 | Landing Page | `landing_page/` | 28 KB | 1024px tall, max 1152px content | `/` |
| 2 | Main Application Dashboard | `main_application_dashboard/` | 16 KB | 1024px tall, 240px sidebar | `/dashboard` |
| 3 | Analysis Loading State | `analysis_loading_state/` | 12 KB | 1024px tall, 512px card | `/analysis/loading` |
| 4 | Analysis Results Dashboard | `analysis_results_dashboard/` | 44 KB | 1024px tall, 240px sidebar | `/analysis/results` |
| 5 | Project Brief Editor | `project_brief_editor/` | 28 KB | 1024px tall, 240px sidebar | `/brief` |
| 6 | Deliverables Checklist | `deliverables_checklist/` | 24 KB | 1024px tall, 240px sidebar | `/deliverables` |
| 7 | Client Clarification Questions | `client_clarification_questions/` | 28 KB | 1024px tall, 240px sidebar | `/questions` |
| + | Recent Activity | derived from sidebar pattern | — | 240px sidebar | `/recent` (essential supporting screen) |

All screens are HTML/CSS exports, not images. Interactions are minimal inline JavaScript (character counter, filters, edit modal, checklist progress, clipboard toasts) and were used as the interaction baseline.

## 2. Design system extraction

### Colour palette

| Token | Value | Use |
| --- | --- | --- |
| `brand-blue` | `#0284C7` | Brand mark, focus rings, active indicators |
| `primary` | `#006398` | Primary buttons (AA contrast with white) |
| `navy` | `#1E293B` | Headings, primary copy, dark CTA band |
| `secondary-text` | `#64748B` | Metadata, supporting copy |
| `background` | `#F8FAFC` | App background |
| `surface` | `#FFFFFF` | Cards, sidebar, header |
| `surface-subtle` | `#F1F5F9` | Secondary buttons, inset headers |
| `border` | `#E2E8F0` | Hairline borders |
| `success` / `-container` | `#0C875E` / `#ECFDF5` | Confirmed |
| `warning` / `-container` | `#B36205` / `#FFFBEB` | Unclear / pending |
| `error` / `-container` | `#DC2626` / `#FEF2F2` | Missing / to be confirmed |

No gradients, glows, or decorative colour washes. Colour carries semantic meaning only.

### Typography

- **Inter** for display, headlines, titles, body, labels.
- **JetBrains Mono** for character counters, percentage/progress numerals, quotation metadata.
- Scale: display 48/56, display-mobile 32/38, headline-lg 30/36, headline-md 22/28, headline-sm 18/24, title 16/22, body-lg 16/24, body 14/21, body-sm 13/18, labels 14/12/11, mono 12/16.
- Headline weights 600–700; body 400; labels 500–600.

### Layout and spacing

- Fixed 240px left sidebar + fluid content; 1200px reading container on the editor/landing, 1024px on results.
- 4px spacing grid: 4, 8, 16, 24, 32, 48.
- Page padding 16px mobile, 32px desktop.
- Sidebar: logo, primary nav, active project sub-nav, footer lock status.

### Elevation, shapes, motion

- Flat surfaces with `1px` borders and `shadow-sm` (`0 1px 2px rgba(15,23,42,0.04)`).
- Radii: 4px small, 8px controls, 12px cards, 16px hero/preview panels, full pills.
- Motion 120ms for state changes, 200ms for panel entry, one easing curve. The only loop is the analysis progress spinner (explicitly allowed by the design system).

### Components reused across screens

- Brand mark (scan-frame SVG) + wordmark.
- Buttons: primary, secondary, tertiary, disabled-with-Soon, icon+label.
- Status pills: Confirmed, Unclear, Pending, To be confirmed.
- Cards: elevated, action, interactive.
- Form fields: textarea, text input, checkbox, search-free selection.
- Left sidebar and mobile header with drawer toggle.
- Toast (bottom-right, navy, success icon).
- Dialog (edit finding).
- Progress bar and step list.
- Quote block (inset background + hairline border).

## 3. Screen-by-screen mapping

### 3.1 Landing Page → `/`
- Sticky header with brand, Features / How It Works / About anchors, Login (tertiary), Get Started (primary).
- Centered hero: "Stop guessing. Start scoping." + subhead + Analyse a Request / See How It Works.
- Product preview panel styled as a browser window: URL `scopely.app/analysis/coffee-shop-website`, Analysis Complete badge, original request column, 4 summary counts, 3 sample finding cards.
- Features section (3 cards), How It Works (3 steps), navy final CTA, footer.
- **Implementation:** links to `/dashboard`; anchors scroll; preview is a live component fed by the sample result, not a screenshot. Header nav collapses into the existing mobile pattern (links hidden, actions remain).

### 3.2 Main Dashboard → `/dashboard`
- Desktop: sidebar with New Analysis (active), Recent Activity, Templates (disabled "Soon"), Active Sample, Local session note.
- Mobile: 56px header with logo + menu button; sidebar drawer.
- Centered 768px workspace: title, description, large request card, character counter, privacy note, Analyse button.
- One example request card with Insert action.
- **Implementation:** fully controlled textarea, 4,000 max, clear button appears when text exists, Zod min 20 chars, error message, insertion of rotating samples, navigation to loading. Analyse is a real button, not a link.

### 3.3 Analysis Loading → `/analysis/loading`
- Minimal header (brand + Cancel), centered 512px card with spinner, progress bar/percentage, 5-stage list with completed/active/pending icons, footer status line.
- **Implementation:** driven by real staged timers and the async mock service; percentages advance 0→100; completed stages check off; Cancel returns to dashboard; direct visit without a request shows a recoverable empty state; service failure shows retry.

### 3.4 Analysis Results → `/analysis/results`
- Header: title + status pill, subtitle, Original Request toggle, New Analysis.
- Collapsible verbatim request panel.
- Four summary cards (Confirmed / Unclear / Missing / Questions).
- Filter pills with counts + link to Brief.
- Section A confirmed cards with quotes + Edit.
- Section B unclear cards with explanation, quote, Edit.
- Section C missing cards with "To be confirmed" and no quotes.
- Inline edit modal.
- **Implementation:** filters are real tabs; request panel persists open state locally; counts update after edits only where statements change; edit writes to the store; quotes are read-only. Missing cards intentionally have no Edit control because a missing requirement has no statement to correct beyond adding information, which belongs in the brief/questions.

### 3.5 Project Brief Editor → `/brief`
- Header: title, Draft/Saved badge, Copy Brief, disabled Export (Soon), Save Changes.
- Paper-like document card with project title input and 10 sections: Overview, Objectives, Audience, Scope & Deliverables, Features, Technical Constraints, Timeline, Responsibilities, Acceptance Criteria, Outstanding Decisions.
- Status pill per section.
- Bottom-right toast.
- **Implementation:** local draft state; dirty indicator; save persists overrides; copy builds a formatted text document; export stays disabled. Section statuses remain analysis metadata.

### 3.6 Deliverables Checklist → `/deliverables`
- Header + Resolve Pending Items link.
- Progress card: 2 of 8 (25%), bar, legend 4 confirmed / 4 pending.
- Group 1 confirmed deliverables with checkboxes; checked items struck through.
- Group 2 requires client confirmation with pending labels.
- **Implementation:** all 8 toggles work; progress recomputes; state persists per analysis; pending group remains visually distinct.

### 3.7 Client Clarification Questions → `/questions`
- Header + Copy All Questions.
- High / Medium / Low priority sections with explanations; each question card has Copy, Reason, and a status label.
- Toast on copy.
- **Implementation:** copy single and copy all (with numbering + priority headings); clipboard failure reports failure; six questions for the coffee sample.

### 3.8 Recent Activity → `/recent` (supporting screen)
- Not supplied as a standalone design. Composed from the sidebar, card, and empty-state patterns.
- Lists locally stored analyses with project title, relative date, counts, and open action; empty state links to `/dashboard`.
- Justification: every workspace screen links to Recent Activity, so a dead link would break the prototype's navigation promise.

## 4. Responsive interpretation

- The exports show desktop (1024px tall) and a mobile header pattern; they do not include tablet/mobile content layouts.
- Implemented: sidebar becomes an overlay drawer below `lg`; grids collapse (4→2 cols, 3→1, 2→1); header actions wrap; page paddings drop from 32 to 16; hero headline uses 32px mobile token; preview panel stacks its columns.
- Tables do not exist in the designs.
- All tap targets are at least 40px high, except inline text actions which retain 16px line height with padded hit areas.

## 5. Deliberate deviations and interpretations

| Item | Decision | Reason |
| --- | --- | --- |
| Material Symbols | Replaced with Lucide | One consistent SVG icon set, no webfont dependency; same sizes/semantics |
| Login link | Routes to `/dashboard` | No auth screen supplied; Phase 1 is explicitly local/no-auth |
| "Soon" items | Render disabled with badge | Preserves the design's honesty; no fake functionality |
| Recent Activity | Added as a page | Referenced by the sidebar on 5 screens |
| Example requests | Rotates through 3 samples via "Try another example" | Demonstrates that different requests produce different analyses without redesigning the card |
| Landing "About" anchor | Scrolls to final CTA section | The export uses `#about` for that section |
| Finding edit | Modal for confirmed/unclear only | Missing findings are gaps, not editable claims |
| Analysis completion | Automatic after staged progress | The export's "View completed results" remains as a skip action |
