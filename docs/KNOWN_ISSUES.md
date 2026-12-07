# Known Issues and Limitations

This file records honest limitations of the Phase 1 prototype. Nothing here is hidden from the UI.

## Product scope

| Area | Limitation | Impact | Intended Phase |
| --- | --- | --- | --- |
| Analysis engine | Rule-based deterministic simulator, not AI. It uses patterns, not language understanding. | Arbitrary requests outside common project types receive more generic findings. Unusual phrasing may be misclassified. | Phase 2 |
| Industry coverage | Rules are strongest for website, mobile, e-commerce, branding, and generic software requests. | Highly specialised domains may produce thin or generic briefs. | Phase 2 |
| Question quality | Questions are template-driven and prioritised by rule. | They are useful drafts, not guaranteed client-ready wording for every industry. | Phase 2 |
| Templates | Sidebar item is disabled and marked **Soon**. | No reusable project templates. | Future |
| Export | Brief export button is disabled and marked **Soon**. | Users must copy the brief as text instead of downloading PDF/DOCX. | Future |
| Accounts | Landing page includes a **Login** affordance that routes to the workspace. | There is no authentication; this is visual continuity with the supplied design. | Phase 3 |
| Collaboration | No sharing, comments, or multi-user access. | The brief lives in one browser profile. | Future |
| Integrations | No email, Slack, Notion, or calendar send. | Questions must be copied and sent manually. | Future |

## Persistence and data

| Area | Limitation | Impact |
| --- | --- | --- |
| Storage | `localStorage`, key `scopely-workspace-v1`. | Data is per-browser and per-device. Clearing site data deletes it. |
| History cap | Newest eight analyses are kept. | Older analyses are silently evicted from the local list. |
| Cross-tab sync | No `storage` event listener. | Two open tabs can overwrite each other's state on their next write. |
| Concurrent editing | Single-user only. | No conflict resolution. |
| Corrupt storage | Rehydration error clears the workspace rather than crashing. | Recovery is destructive by design; there is no backup. |
| Large briefs | Browser quota is finite (typically ~5 MB). | Extremely long requests and many saved briefs could hit quota; the app does not surface a quota-specific warning. |

## Interaction and accessibility

| Area | Limitation | Impact |
| --- | --- | --- |
| Clipboard | Uses `navigator.clipboard.writeText`, which requires a secure context and permission. | On insecure origins or denied permission, a failure toast is shown; no automatic fallback prompt. |
| Loading | Duration and stages are simulated (about 3.4 seconds). | Timing does not reflect real analysis work. |
| Reduced motion | CSS animations are reduced; the staged loading labels still change. | Acceptable for a prototype, but not a fully static alternative. |
| Screen readers | Automated coverage is limited to roles/labels; no full manual screen-reader audit has been performed after Phase 4 UX changes. | Some announcement nuances may remain. |
| Keyboard | Table-stakes focus management is implemented (dialog trap, Escape, drawer, skip link). | A full WCAG 2.2 AA audit is still pending. |
| Colour contrast | Tokens are taken from the supplied design system. | Not independently contrast-tested against every background combination. |

## Engineering

| Area | Limitation | Impact |
| --- | --- | --- |
| AI integration | `AnalysisService` is the planned seam, but no provider adapter exists. | A real implementation still needs prompting, streaming, retries, cost controls, and safety review. |
| Unit tests | 46 tests cover domain logic, selectors, store, and dashboard interaction. | Other screens rely primarily on the Playwright journey rather than component-level tests. |
| Browser tests | Chromium only, desktop journey plus one responsive spec. | Firefox, WebKit, and multi-browser regressions are not covered. |
| Visual regression | No screenshot diffing. | Visual drift is not automatically caught. |
| E2E setup | Requires `npx playwright install chromium` and a production build. | Fresh CI environments must run both steps. |
| Error reporting | Client errors log to the console only. | No telemetry by design; production triage would need a privacy-reviewed solution. |
| Performance | Small bundle and static routes, but no performance budget is enforced. | Regressions are possible as features grow. |
| i18n | English only; dates use `en-GB`, counts use `en-US` formatting. | Locale-specific wording and date conventions are not supported. |

## Design fidelity

| Area | Limitation |
| --- | --- |
| Material Symbols | Replaced with Lucide equivalents as an intentional, consistent icon policy. |
| Reference assets | The supplied screens are HTML/Tailwind exports; no bitmap or font assets from the originals were required. |
| Responsiveness | Breakpoints follow Tailwind defaults (`sm`, `md`, `lg`); the supplied fixed-width layout was adapted, not pixel-cloned. |
| Motion | Transitions are restrained and respect reduced-motion; no bespoke animation system. |

## Reporting

If you find an issue not listed here, follow `CONTRIBUTING.md`. Do not include real client data in public reports.
