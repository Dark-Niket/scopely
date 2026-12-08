# Launch Metrics & Success Criteria — Scopely

**Date:** 2026-12-08  
**Reference:** `docs/ANALYTICS_AND_GROWTH.md`

---

## 1. Private Pilot Success Criteria (Pre-Launch Gate)

| Metric / Signal | Target | How Measured |
| --- | --- | --- |
| Pilot participants completing >= 1 real request | >= 5 practitioners | Direct pilot log |
| Quote-verification failures reaching UI | **0** | Server logs (`rejectedFindingCount` logged; 0 unverified findings returned) |
| Analysis completion rate | >= 95% | `analysis_completed / analysis_started` |
| Qualitative trust & comprehension | Users correctly explain Confirmed vs. Unclear vs. Missing | Post-session 10-min debrief |

---

## 2. Limited Public Beta Targets (First 30 Days Post-Launch)

| Metric | Target Range | Guardrail |
| --- | --- | --- |
| **Activation Rate** | >= 40% of new sessions complete >= 1 analysis and copy questions or save brief | Exclude sample-only test runs if possible |
| **Question Copy / Brief Save Rate** | >= 35% of completed analyses | Primary proxy for real utility |
| **P95 Analysis Latency** | <= 8,000 ms | Track per AI provider |
| **Blended AI Cost per Analysis** | <= $0.006 | Monitor provider billing daily |
| **Error Rate (5xx)** | < 1% | Alert on `/api/v1/analyses` failures |
