# Phase 4 Design Decisions

## 1. Preserve product identity and invariants
- **Decision:** Keep the existing Scopely visual system (navy/blue/slate palette, Inter/JetBrains Mono, card/table patterns, Lucide icons) and existing route structure.
- **Why:** Phase 4 scope is UX refinement, not redesign. The existing identity is coherent and already aligned with the design reference.
- **Invariant preserved:** Confirmed/unclear findings remain quote-backed; missing remains "To be confirmed" with no quote.

## 2. Make storage/processing copy truthful by mode
- **Decision:** Replace hardcoded "Local session only / No account, no server / Stored in this browser only" messaging with mode-aware copy using `isMockModeEnabled()`.
- **Why:** Phase 2 introduced API-backed analysis and server sync for project edits. The old copy was misleading.
- **Copy rules:** Mock mode explicitly says simulated/local browser-only. API mode says analysed through Scopely and edits saved in browser/synced when available. No claim of accounts, cross-device sync guarantees, or automatic sending.

## 3. Improve first-run understanding without adding features
- **Decision:** Add "How Scopely works", "What you get", and "For a better result" guidance on the dashboard; expose all three sample requests as selectable cards.
- **Why:** New users need to understand the product value and input quality before analysis. Samples reduce blank-page friction.
- **Non-change:** No new templates feature, no auth, no backend change.

## 4. Make analysis results easier to read, not more certain
- **Decision:** Add a "How to read this analysis" legend, section descriptions, explicit "Evidence from request" quote labels, and stronger missing-data explanation.
- **Why:** The core UX risk is misreading ambiguity/missing info as confirmed scope.
- **Non-change:** No classification logic changes; no hiding uncertain/missing items; no auto-confirmation.

## 5. Make save state honest
- **Decision:** Brief/finding/question saves now report local save vs synced outcome; brief shows last local save time and AI-drafted/editable note.
- **Why:** Users need confidence about whether edits were saved and whether sync failed.
- **Non-change:** Local store remains source of immediate UI state; existing sync endpoints used as before. Re-analysis still uses new analysis IDs and does not overwrite existing saved brief edits.

## 6. Make question review explicit
- **Decision:** Replace the hidden cycle-status button with an explicit status select (`Open`, `Sent to client`, `Resolved`, `Dismissed`).
- **Why:** Status tracking was not discoverable and gave no clear affordance.
- **Non-change:** No outbound messaging/email integration; copy remains manual.

## 7. Accessibility/responsive polish
- **Decision:** Keep changes within existing components; improve labels, helper text, min hit sizes (`min-h-10/11` on key controls), wrapping, and mobile stacking.
- **Why:** Low-risk improvements that make the existing flows more usable on small screens and keyboards.
- **Limit:** No full manual screen-reader audit was performed; automated checks and code review were used.

## 8. Analytics/instrumentation
- **Decision:** No analytics SDK or event pipeline added.
- **Why:** No approved privacy-reviewed analytics service; Phase 4 constraint says do not collect project descriptions/sensitive brief content or unnecessary personal info.
- **Recommendation:** If added later, use minimal server-side/product events only (analysis started/completed/failed, brief saved, question copied count bucketed, export used) with no request/brief text payloads and clear privacy notice.
